// ============================================================
// Edge Function : oura-oauth-callback
//
// Reçoit le retour OAuth de Oura :
//   GET ?code=XXX&state=<état à usage unique créé par oauth-start>
//
// Même déroulé que polar-, withings- et whoop-oauth-callback : l'état (table oauth_states) donne l'utilisateur et l'adresse de retour
// (aucun JWT dans l'URL), on échange le code contre les jetons, on garde la connexion (connexions_app) et les jetons chiffrés (Vault),
// puis on renvoie vers l'app (rush://oura).
//
// Sans paramètre (test d'adresse), la fonction répond 200 « ok » et ne fait rien d'autre.
//
// Déploiement : supabase functions deploy oura-oauth-callback --no-verify-jwt
// Secrets (jamais dans le code) : OURA_CLIENT_ID, OURA_CLIENT_SECRET
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { FALLBACK_REDIRECT, consumeState, pickSafeReturnUrl, redirectToApp } from "../_shared/oauth-state.ts";
import { ecrireJetons } from "../_shared/jetons.ts";

const CLIENT_ID = Deno.env.get("OURA_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("OURA_CLIENT_SECRET") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TOKEN_URL = "https://api.ouraring.com/oauth/token";
const REDIRECT_URI = `${SUPABASE_URL}/functions/v1/oura-oauth-callback`;

/** Échange du code. Oura accepte le secret dans le corps ou en Basic : on l'envoie dans le corps, puis en Basic si Oura répond 401. */
async function echangerCode(code: string): Promise<{ status: number; json: any }> {
  const corps = (avecSecret: boolean) =>
    new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI, ...(avecSecret ? { client_id: CLIENT_ID, client_secret: CLIENT_SECRET } : {}) }).toString();
  let res = await fetch(TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "Rush/1.0" }, body: corps(true) });
  if (res.status === 401) {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "Rush/1.0", Authorization: `Basic ${btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)}` },
      body: corps(false),
    });
  }
  return { status: res.status, json: await res.json().catch(() => null) };
}

Deno.serve(async (req) => {
  let returnUrl = FALLBACK_REDIRECT;
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    if (!code && !state && !error) return new Response("ok", { status: 200, headers: { "Content-Type": "text/plain" } });

    if (error) return redirectToApp(returnUrl, { oura_error: /^[a-z_]{1,40}$/.test(error) ? error : "oura_refused" });
    if (!code || !state) return redirectToApp(returnUrl, { oura_error: "missing_code_or_state" });
    if (!CLIENT_ID || !CLIENT_SECRET) {
      console.error("Oura : secrets absents");
      return redirectToApp(returnUrl, { oura_error: "not_configured" });
    }

    // 1) Consommer l'état (usage unique) : identifie l'utilisateur
    const sbAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const consumed = await consumeState(sbAdmin, state, "oura");
    if (!consumed) return redirectToApp(returnUrl, { oura_error: "invalid_state" });
    returnUrl = pickSafeReturnUrl(consumed.return_url);
    const userId = consumed.user_id;

    // 2) Échange du code contre les jetons
    const { status, json } = await echangerCode(code);
    if (!json?.access_token || !json?.refresh_token) {
      // Seul le statut est journalisé (jamais le corps : il peut contenir des jetons)
      console.error("Oura token exchange failed:", status, typeof json?.error === "string" ? json.error.slice(0, 40) : "");
      return redirectToApp(returnUrl, { oura_error: `token_exchange_${status}` });
    }

    // 3) La connexion, puis les jetons chiffrés dans Vault (jamais en clair dans une table)
    const { data: avant } = await sbAdmin.from("connexions_app").select("id").eq("user_id", userId).eq("app", "oura").maybeSingle();
    const expiresAt = new Date(Date.now() + (Number(json.expires_in) || 86_400) * 1000).toISOString();
    const { error: insertErr } = await sbAdmin.from("connexions_app").upsert({
      user_id: userId,
      app: "oura",
      expires_at: expiresAt,
      scope: String(json.scope ?? "").slice(0, 200) || null,
    }, { onConflict: "user_id,app" });
    if (insertErr) {
      console.error("Insert connexions_app failed:", insertErr.code || "");
      return redirectToApp(returnUrl, { oura_error: "db_insert_failed" });
    }
    try {
      await ecrireJetons(sbAdmin, userId, "oura", { access_token: json.access_token, refresh_token: json.refresh_token }, expiresAt);
    } catch (_e) {
      if (!avant) await sbAdmin.from("connexions_app").delete().eq("user_id", userId).eq("app", "oura");
      return redirectToApp(returnUrl, { oura_error: "token_save_failed" });
    }

    return redirectToApp(returnUrl, { oura_connected: "1" });
  } catch (e) {
    console.error("oura-oauth-callback unhandled:", String((e as any)?.message || e).slice(0, 200));
    return redirectToApp(returnUrl, { oura_error: "unexpected" });
  }
});
