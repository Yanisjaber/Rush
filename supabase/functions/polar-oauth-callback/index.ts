// ============================================================
// Edge Function : polar-oauth-callback
//
// Reçoit le retour OAuth de Polar AccessLink :
//   GET ?code=XXX&state=<état à usage unique créé par oauth-start>
//
// Même déroulé que strava-oauth-callback : l'état (table oauth_states) donne l'utilisateur et l'adresse de retour (aucun JWT dans l'URL),
// on échange le code contre le jeton (client_secret en Basic), on ENREGISTRE l'utilisateur chez Polar (obligatoire avant de lire ses données),
// on garde la connexion (connexions_app) et le jeton chiffré (Vault), puis on renvoie vers l'app (rush://polar).
//
// Déploiement : supabase functions deploy polar-oauth-callback --no-verify-jwt
// Secrets (jamais dans le code) : supabase secrets set POLAR_CLIENT_ID=… POLAR_CLIENT_SECRET=…
// --no-verify-jwt : Polar appelle cette adresse sans en-tête d'authentification ; l'identité vient de l'état à usage unique.
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { FALLBACK_REDIRECT, consumeState, pickSafeReturnUrl, redirectToApp } from "../_shared/oauth-state.ts";
import { ecrireJetons } from "../_shared/jetons.ts";

const POLAR_CLIENT_ID = Deno.env.get("POLAR_CLIENT_ID")!;
const POLAR_CLIENT_SECRET = Deno.env.get("POLAR_CLIENT_SECRET")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  let returnUrl = FALLBACK_REDIRECT;
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    if (error) return redirectToApp(returnUrl, { polar_error: /^[a-z_]{1,40}$/.test(error) ? error : "polar_refused" });
    if (!code || !state) return redirectToApp(returnUrl, { polar_error: "missing_code_or_state" });

    // 1) Consommer l'état (usage unique) : identifie l'utilisateur
    const sbAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const consumed = await consumeState(sbAdmin, state, "polar");
    if (!consumed) return redirectToApp(returnUrl, { polar_error: "invalid_state" });
    returnUrl = pickSafeReturnUrl(consumed.return_url);
    const userId = consumed.user_id;

    // 2) Échanger le code contre le jeton (Basic client_id:client_secret, corps en formulaire)
    const basic = btoa(`${POLAR_CLIENT_ID}:${POLAR_CLIENT_SECRET}`);
    const tokenRes = await fetch("https://polarremote.com/v2/oauth2/token", {
      method: "POST",
      headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({ grant_type: "authorization_code", code }).toString(),
    });
    if (!tokenRes.ok) {
      console.error("Polar token exchange failed:", tokenRes.status);
      return redirectToApp(returnUrl, { polar_error: `token_exchange_${tokenRes.status}` });
    }
    const tokens: any = await tokenRes.json();
    if (!tokens.access_token || tokens.x_user_id == null) return redirectToApp(returnUrl, { polar_error: "no_access_token" });

    // 3) Enregistrer l'utilisateur chez Polar. 409 = déjà enregistré (reconnexion) : c'est bon. 403 = consentements non acceptés.
    const reg = await fetch("https://www.polaraccesslink.com/v3/users", {
      method: "POST",
      headers: { Authorization: `Bearer ${tokens.access_token}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ "member-id": userId }),
    });
    if (reg.status === 403) return redirectToApp(returnUrl, { polar_error: "consent_missing" });
    if (!reg.ok && reg.status !== 409) {
      console.error("Polar register failed:", reg.status);
      return redirectToApp(returnUrl, { polar_error: `register_${reg.status}` });
    }

    // 4) La connexion, puis le jeton chiffré dans Vault (jamais en clair dans une table)
    const { data: avant } = await sbAdmin.from("connexions_app").select("id").eq("user_id", userId).eq("app", "polar").maybeSingle();
    const expiresAt = new Date(Date.now() + Math.min(Number(tokens.expires_in) || 31_535_999, 31_536_000) * 1000).toISOString();
    const { error: insertErr } = await sbAdmin.from("connexions_app").upsert({
      user_id: userId,
      app: "polar",
      external_id: String(tokens.x_user_id),
      expires_at: expiresAt,
      scope: "accesslink.read_all",
    }, { onConflict: "user_id,app" });
    if (insertErr) {
      console.error("Insert connexions_app failed:", insertErr.code || "");
      return redirectToApp(returnUrl, { polar_error: "db_insert_failed" });
    }
    try {
      await ecrireJetons(sbAdmin, userId, "polar", { access_token: tokens.access_token }, expiresAt);
    } catch (_e) {
      if (!avant) await sbAdmin.from("connexions_app").delete().eq("user_id", userId).eq("app", "polar");
      return redirectToApp(returnUrl, { polar_error: "token_save_failed" });
    }

    return redirectToApp(returnUrl, { polar_connected: "1" });
  } catch (e) {
    console.error("polar-oauth-callback unhandled:", String((e as any)?.message || e).slice(0, 200));
    return redirectToApp(returnUrl, { polar_error: "unexpected" });
  }
});
