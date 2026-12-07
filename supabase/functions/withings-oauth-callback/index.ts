// ============================================================
// Edge Function : withings-oauth-callback
//
// Reçoit le retour OAuth de Withings :
//   GET ?code=XXX&state=<état à usage unique créé par oauth-start>
//
// Même déroulé que strava-oauth-callback et polar-oauth-callback : l'état (table oauth_states) donne l'utilisateur et l'adresse de retour
// (aucun JWT dans l'URL), on échange le code contre les jetons, on garde la connexion (connexions_app) et les jetons chiffrés (Vault),
// puis on renvoie vers l'app (rush://withings).
//
// Withings demande une signature : HMAC-SHA256 (clé = client_secret) de « requesttoken,client_id,nonce », le nonce venant de /v2/signature.
// Le code d'autorisation ne vit que 30 secondes : on l'échange tout de suite.
//
// Sans paramètre (test d'adresse du tableau de bord Withings), la fonction répond 200 « ok » : elle ne fait rien d'autre.
//
// Déploiement : supabase functions deploy withings-oauth-callback --no-verify-jwt
// Secrets (jamais dans le code) : WITHINGS_CLIENT_ID, WITHINGS_CLIENT_SECRET
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { FALLBACK_REDIRECT, consumeState, pickSafeReturnUrl, redirectToApp } from "../_shared/oauth-state.ts";
import { ecrireJetons } from "../_shared/jetons.ts";
import { signerWithings } from "../_shared/withings.ts";

const CLIENT_ID = Deno.env.get("WITHINGS_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("WITHINGS_CLIENT_SECRET") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API = "https://wbsapi.withings.net";
const REDIRECT_URI = `${SUPABASE_URL}/functions/v1/withings-oauth-callback`;

Deno.serve(async (req) => {
  let returnUrl = FALLBACK_REDIRECT;
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    // Test d'adresse du tableau de bord Withings (aucun paramètre) : on répond simplement « ok ».
    if (!code && !state && !error) return new Response("ok", { status: 200, headers: { "Content-Type": "text/plain" } });

    if (error) return redirectToApp(returnUrl, { withings_error: /^[a-z_]{1,40}$/.test(error) ? error : "withings_refused" });
    if (!code || !state) return redirectToApp(returnUrl, { withings_error: "missing_code_or_state" });
    if (!CLIENT_ID || !CLIENT_SECRET) {
      console.error("Withings : secrets absents");
      return redirectToApp(returnUrl, { withings_error: "not_configured" });
    }

    // 1) Consommer l'état (usage unique) : identifie l'utilisateur
    const sbAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const consumed = await consumeState(sbAdmin, state, "withings");
    if (!consumed) return redirectToApp(returnUrl, { withings_error: "invalid_state" });
    returnUrl = pickSafeReturnUrl(consumed.return_url);
    const userId = consumed.user_id;

    // 2) Un nonce (valable une fois), puis l'échange du code, signé
    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonceRes = await fetch(`${API}/v2/signature`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        action: "getnonce", client_id: CLIENT_ID, timestamp,
        signature: await signerWithings(["getnonce", CLIENT_ID, timestamp], CLIENT_SECRET),
      }).toString(),
    });
    const nonceJson: any = await nonceRes.json().catch(() => null);
    const nonce = nonceJson?.status === 0 ? nonceJson?.body?.nonce : null;
    if (!nonce) {
      console.error("Withings nonce failed:", nonceRes.status, nonceJson?.status ?? "");
      return redirectToApp(returnUrl, { withings_error: `nonce_${nonceJson?.status ?? nonceRes.status}` });
    }

    const tokenRes = await fetch(`${API}/v2/oauth2`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        action: "requesttoken", client_id: CLIENT_ID, nonce,
        signature: await signerWithings(["requesttoken", CLIENT_ID, nonce], CLIENT_SECRET),
        grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI,
      }).toString(),
    });
    const tokenJson: any = await tokenRes.json().catch(() => null);
    const tokens = tokenJson?.status === 0 ? tokenJson?.body : null;
    if (!tokens?.access_token || !tokens?.refresh_token) {
      // Seul le code de statut de Withings est journalisé (jamais le corps : il peut contenir des jetons)
      console.error("Withings token exchange failed:", tokenRes.status, tokenJson?.status ?? "");
      return redirectToApp(returnUrl, { withings_error: `token_exchange_${tokenJson?.status ?? tokenRes.status}` });
    }

    // 3) La connexion, puis les jetons chiffrés dans Vault (jamais en clair dans une table)
    const { data: avant } = await sbAdmin.from("connexions_app").select("id").eq("user_id", userId).eq("app", "withings").maybeSingle();
    const expiresAt = new Date(Date.now() + (Number(tokens.expires_in) || 10_800) * 1000).toISOString();
    const { error: insertErr } = await sbAdmin.from("connexions_app").upsert({
      user_id: userId,
      app: "withings",
      external_id: tokens.userid != null ? String(tokens.userid) : null,
      expires_at: expiresAt,
      scope: String(tokens.scope ?? "").slice(0, 200) || null,
    }, { onConflict: "user_id,app" });
    if (insertErr) {
      console.error("Insert connexions_app failed:", insertErr.code || "");
      return redirectToApp(returnUrl, { withings_error: "db_insert_failed" });
    }
    try {
      await ecrireJetons(sbAdmin, userId, "withings", { access_token: tokens.access_token, refresh_token: tokens.refresh_token }, expiresAt);
    } catch (_e) {
      if (!avant) await sbAdmin.from("connexions_app").delete().eq("user_id", userId).eq("app", "withings");
      return redirectToApp(returnUrl, { withings_error: "token_save_failed" });
    }

    return redirectToApp(returnUrl, { withings_connected: "1" });
  } catch (e) {
    console.error("withings-oauth-callback unhandled:", String((e as any)?.message || e).slice(0, 200));
    return redirectToApp(returnUrl, { withings_error: "unexpected" });
  }
});
