// ============================================================
// Edge Function : intervals-oauth-callback
//
// Reçoit le retour OAuth d'Intervals.icu :
//   GET ?code=XXX&state=<état à usage unique créé par oauth-start>
//
// Même déroulé que polar-oauth-callback : l'état (table oauth_states) donne l'utilisateur et l'adresse de retour (aucun JWT dans l'URL),
// on échange le code (valable 2 minutes) contre le jeton, on garde la connexion (connexions_app) et le jeton chiffré (Vault), puis on renvoie vers l'app (rush://intervals).
// Intervals.icu n'a pas de jeton de renouvellement : un nouveau jeton remplace l'ancien à chaque autorisation.
//
// Sans paramètre, la fonction répond 200 « ok » et ne fait rien d'autre.
//
// Déploiement : supabase functions deploy intervals-oauth-callback --no-verify-jwt
// Secrets (jamais dans le code) : INTERVALS_CLIENT_ID, INTERVALS_CLIENT_SECRET
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { FALLBACK_REDIRECT, consumeState, pickSafeReturnUrl, redirectToApp } from "../_shared/oauth-state.ts";
import { ecrireJetons } from "../_shared/jetons.ts";

const CLIENT_ID = Deno.env.get("INTERVALS_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("INTERVALS_CLIENT_SECRET") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TOKEN_URL = "https://intervals.icu/api/oauth/token";
// Cloudflare bloque certains clients sans User-Agent reconnaissable
const UA = "Mozilla/5.0 (compatible; Rush/1.0)";

Deno.serve(async (req) => {
  let returnUrl = FALLBACK_REDIRECT;
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    if (!code && !state && !error) return new Response("ok", { status: 200, headers: { "Content-Type": "text/plain" } });

    if (error) return redirectToApp(returnUrl, { intervals_error: /^[a-z_]{1,40}$/.test(error) ? error : "intervals_refused" });
    if (!code || !state) return redirectToApp(returnUrl, { intervals_error: "missing_code_or_state" });
    if (!CLIENT_ID || !CLIENT_SECRET) {
      console.error("Intervals : secrets absents");
      return redirectToApp(returnUrl, { intervals_error: "not_configured" });
    }

    // 1) Consommer l'état (usage unique) : identifie l'utilisateur
    const sbAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const consumed = await consumeState(sbAdmin, state, "intervals");
    if (!consumed) return redirectToApp(returnUrl, { intervals_error: "invalid_state" });
    returnUrl = pickSafeReturnUrl(consumed.return_url);
    const userId = consumed.user_id;

    // 2) Échange du code (le code ne vit que 2 minutes)
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json", "User-Agent": UA },
      body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code }).toString(),
    });
    const tokens: any = await res.json().catch(() => null);
    if (!res.ok || !tokens?.access_token) {
      // Seul le statut est journalisé (jamais le corps : il peut contenir un jeton)
      console.error("Intervals token exchange failed:", res.status);
      return redirectToApp(returnUrl, { intervals_error: `token_exchange_${res.status}` });
    }

    // 3) La connexion, puis le jeton chiffré dans Vault (jamais en clair dans une table)
    const { data: avant } = await sbAdmin.from("connexions_app").select("id").eq("user_id", userId).eq("app", "intervals").maybeSingle();
    const { error: insertErr } = await sbAdmin.from("connexions_app").upsert({
      user_id: userId,
      app: "intervals",
      external_id: tokens.athlete?.id != null ? String(tokens.athlete.id).slice(0, 40) : null,
      scope: String(tokens.scope ?? "").slice(0, 200) || null,
    }, { onConflict: "user_id,app" });
    if (insertErr) {
      console.error("Insert connexions_app failed:", insertErr.code || "");
      return redirectToApp(returnUrl, { intervals_error: "db_insert_failed" });
    }
    try {
      await ecrireJetons(sbAdmin, userId, "intervals", { access_token: tokens.access_token });
    } catch (_e) {
      if (!avant) await sbAdmin.from("connexions_app").delete().eq("user_id", userId).eq("app", "intervals");
      return redirectToApp(returnUrl, { intervals_error: "token_save_failed" });
    }

    return redirectToApp(returnUrl, { intervals_connected: "1" });
  } catch (e) {
    console.error("intervals-oauth-callback unhandled:", String((e as any)?.message || e).slice(0, 200));
    return redirectToApp(returnUrl, { intervals_error: "unexpected" });
  }
});
