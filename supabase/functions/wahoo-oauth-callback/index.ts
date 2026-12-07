// ============================================================
// Edge Function : wahoo-oauth-callback
//
// Reçoit le retour OAuth de Wahoo :
//   GET ?code=XXX&state=<état à usage unique créé par oauth-start>
//
// Même déroulé que whoop-oauth-callback : l'état (table oauth_states) donne l'utilisateur et l'adresse de retour (aucun JWT dans l'URL),
// on échange le code contre les jetons, on garde la connexion (connexions_app) et les jetons chiffrés (Vault), puis on renvoie vers l'app (rush://wahoo).
//
// Sans paramètre (test d'adresse), la fonction répond 200 « ok » et ne fait rien d'autre.
//
// Déploiement : supabase functions deploy wahoo-oauth-callback --no-verify-jwt
// Secrets (jamais dans le code) : WAHOO_CLIENT_ID, WAHOO_CLIENT_SECRET
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { FALLBACK_REDIRECT, consumeState, pickSafeReturnUrl, redirectToApp } from "../_shared/oauth-state.ts";
import { ecrireJetons } from "../_shared/jetons.ts";

const CLIENT_ID = Deno.env.get("WAHOO_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("WAHOO_CLIENT_SECRET") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TOKEN_URL = "https://api.wahooligan.com/oauth/token";
const REDIRECT_URI = `${SUPABASE_URL}/functions/v1/wahoo-oauth-callback`;

Deno.serve(async (req) => {
  let returnUrl = FALLBACK_REDIRECT;
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    if (!code && !state && !error) return new Response("ok", { status: 200, headers: { "Content-Type": "text/plain" } });

    if (error) return redirectToApp(returnUrl, { wahoo_error: /^[a-z_]{1,40}$/.test(error) ? error : "wahoo_refused" });
    if (!code || !state) return redirectToApp(returnUrl, { wahoo_error: "missing_code_or_state" });
    if (!CLIENT_ID || !CLIENT_SECRET) {
      console.error("Wahoo : secrets absents");
      return redirectToApp(returnUrl, { wahoo_error: "not_configured" });
    }

    // 1) Consommer l'état (usage unique) : identifie l'utilisateur
    const sbAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const consumed = await consumeState(sbAdmin, state, "wahoo");
    if (!consumed) return redirectToApp(returnUrl, { wahoo_error: "invalid_state" });
    returnUrl = pickSafeReturnUrl(consumed.return_url);
    const userId = consumed.user_id;

    // 2) Échange du code contre les jetons (Wahoo attend les paramètres dans l'adresse, comme dans sa doc)
    const params = new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code, redirect_uri: REDIRECT_URI, grant_type: "authorization_code" });
    const res = await fetch(`${TOKEN_URL}?${params.toString()}`, { method: "POST" });
    const json: any = await res.json().catch(() => null);
    if (!json?.access_token || !json?.refresh_token) {
      // Seul le statut est journalisé (jamais le corps : il peut contenir des jetons)
      console.error("Wahoo token exchange failed:", res.status, typeof json?.error === "string" ? json.error.slice(0, 40) : "");
      return redirectToApp(returnUrl, { wahoo_error: `token_exchange_${res.status}` });
    }

    // 3) La connexion, puis les jetons chiffrés dans Vault (jamais en clair dans une table)
    const { data: avant } = await sbAdmin.from("connexions_app").select("id").eq("user_id", userId).eq("app", "wahoo").maybeSingle();
    const expiresAt = new Date(Date.now() + (Number(json.expires_in) || 7200) * 1000).toISOString();
    const { error: insertErr } = await sbAdmin.from("connexions_app").upsert({
      user_id: userId,
      app: "wahoo",
      expires_at: expiresAt,
      scope: String(json.scope ?? "").slice(0, 200) || null,
    }, { onConflict: "user_id,app" });
    if (insertErr) {
      console.error("Insert connexions_app failed:", insertErr.code || "");
      return redirectToApp(returnUrl, { wahoo_error: "db_insert_failed" });
    }
    try {
      await ecrireJetons(sbAdmin, userId, "wahoo", { access_token: json.access_token, refresh_token: json.refresh_token }, expiresAt);
    } catch (_e) {
      if (!avant) await sbAdmin.from("connexions_app").delete().eq("user_id", userId).eq("app", "wahoo");
      return redirectToApp(returnUrl, { wahoo_error: "token_save_failed" });
    }

    return redirectToApp(returnUrl, { wahoo_connected: "1" });
  } catch (e) {
    console.error("wahoo-oauth-callback unhandled:", String((e as any)?.message || e).slice(0, 200));
    return redirectToApp(returnUrl, { wahoo_error: "unexpected" });
  }
});
