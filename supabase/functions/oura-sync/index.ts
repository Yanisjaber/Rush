// ============================================================
// Edge Function : oura-sync
//
// Appelée par l'app (POST, JWT Supabase) :
//   { "action": "sync" }        → importe dans `health_metrics` (source « oura ») les nuits (durées, HRV, FC de repos, respiration) et la SpO₂ des 30 derniers jours
//   { "action": "sync", "annee": 2021 } → pareil pour toute l'année 2021 (l'app l'appelle année par année : tout l'historique)
//   { "action": "disconnect" }  → révoque l'accès chez Oura, retire la connexion et les mesures venues de Oura
//
// Le jeton de renouvellement d'Oura est à USAGE UNIQUE : le NOUVEAU jeton remplace l'ancien à chaque renouvellement
// (deux renouvellements en même temps font échouer le second). Les jetons restent dans Vault.
// Déploiement : supabase functions deploy oura-sync
// Secrets : OURA_CLIENT_ID, OURA_CLIENT_SECRET
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { corsHeadersFor } from "../_shared/cors.ts";
import { ecrireJetons, lireJetons } from "../_shared/jetons.ts";
import { lignesSommeilOura, lignesSpo2Oura, type LigneSanteOura } from "../_shared/oura.ts";

const CLIENT_ID = Deno.env.get("OURA_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("OURA_CLIENT_SECRET") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API = "https://api.ouraring.com";
const TOKEN_URL = "https://api.ouraring.com/oauth/token";
// Oura rejette (403) les requêtes sans User-Agent
const UA = { "User-Agent": "Rush/1.0" };

class JetonRefuse extends Error {}
class TropDeRequetes extends Error {}

async function lire(chemin: string, jeton: string, params: Record<string, string>): Promise<any> {
  const res = await fetch(`${API}${chemin}?${new URLSearchParams(params).toString()}`, { headers: { ...UA, Authorization: `Bearer ${jeton}` } });
  if (res.status === 401) throw new JetonRefuse();
  if (res.status === 429) throw new TropDeRequetes();
  if (!res.ok) {
    console.error("Oura", chemin, "statut", res.status);
    throw new Error(`oura_${res.status}`);
  }
  return await res.json().catch(() => ({}));
}

/** Toutes les pages d'une collection (data[] + next_token), 10 pages au plus (40 pour une année entière). Les dates sont AAAA-MM-JJ. */
async function toutesLesPages(chemin: string, jeton: string, debut: string, fin: string, pagesMax = 10): Promise<any[]> {
  const donnees: any[] = [];
  let suite = "";
  for (let page = 0; page < pagesMax; page++) {
    const corps = await lire(chemin, jeton, { start_date: debut, end_date: fin, ...(suite ? { next_token: suite } : {}) });
    if (Array.isArray(corps.data)) donnees.push(...corps.data);
    suite = typeof corps.next_token === "string" ? corps.next_token : "";
    if (!suite) break;
  }
  return donnees;
}

/** Renouvelle le jeton d'accès (le secret dans le corps, puis en Basic si Oura répond 401) et range les DEUX nouveaux jetons. */
async function renouveler(sb: any, userId: string, refresh: string): Promise<string> {
  const corps = (avecSecret: boolean) =>
    new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, ...(avecSecret ? { client_id: CLIENT_ID, client_secret: CLIENT_SECRET } : {}) }).toString();
  let res = await fetch(TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", ...UA }, body: corps(true) });
  if (res.status === 401) {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", ...UA, Authorization: `Basic ${btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)}` },
      body: corps(false),
    });
  }
  const t: any = await res.json().catch(() => null);
  if (!t?.access_token || !t?.refresh_token) {
    console.error("Oura renouvellement refusé, statut", res.status);
    throw new JetonRefuse();
  }
  await ecrireJetons(sb, userId, "oura", { access_token: t.access_token, refresh_token: t.refresh_token }, new Date(Date.now() + (Number(t.expires_in) || 86_400) * 1000).toISOString());
  return t.access_token;
}

Deno.serve(async (req) => {
  const cors = corsHeadersFor(req);
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "").trim();
    const { data: { user }, error: authErr } = await createClient(SUPABASE_URL, SUPABASE_ANON_KEY).auth.getUser(jwt);
    if (authErr || !user) return json({ error: "unauthorized" }, 401);
    const corps = await req.json().catch(() => ({}));
    const action = String(corps?.action || "sync");
    // `annee` : importer UNE année civile entière (l'import de tout l'historique, année par année) au lieu des derniers jours
    const anneeBrute = Number(corps?.annee);
    const annee = Number.isInteger(anneeBrute) && anneeBrute >= 2000 && anneeBrute <= new Date().getFullYear() ? anneeBrute : null;

    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: conn } = await sb.from("connexions_app").select("id, expires_at").eq("user_id", user.id).eq("app", "oura").maybeSingle();
    if (!conn) return json({ error: "not_connected" }, 404);
    if (action !== "sync" && action !== "disconnect") return json({ error: "invalid_action" }, 400);
    if (!CLIENT_ID || !CLIENT_SECRET) return json({ error: "not_configured" }, 500);

    const jetons = await lireJetons(sb, user.id, "oura");

    if (action === "disconnect") {
      // On révoque chez Oura (meilleur effort : si le jeton est déjà mort, on retire quand même tout chez nous)
      if (jetons?.access_token) {
        try {
          await fetch(`${API}/oauth/revoke?access_token=${encodeURIComponent(jetons.access_token)}`, { headers: UA });
        } catch (_e) { /* réseau : on continue */ }
      }
      await sb.from("health_metrics").delete().eq("user_id", user.id).eq("source", "oura");
      const { error } = await sb.from("connexions_app").delete().eq("user_id", user.id).eq("app", "oura");
      if (error) return json({ error: "delete_connexions_app_failed" }, 500);
      return json({ ok: true });
    }

    if (!jetons?.refresh_token) return json({ error: "no_token" }, 409);
    let access = jetons.access_token ?? "";
    // Jeton absent ou proche de la fin (moins de 5 minutes) : on le renouvelle avant de s'en servir
    if (!access || !conn.expires_at || new Date(conn.expires_at).getTime() - Date.now() < 5 * 60_000) access = await renouveler(sb, user.id, jetons.refresh_token);

    const lancer = async (jeton: string): Promise<LigneSanteOura[]> => {
      const jour = (d: Date) => d.toISOString().slice(0, 10);
      const debut = annee ? `${annee}-01-01` : jour(new Date(Date.now() - 30 * 86_400_000));
      // demain : une nuit finie ce matin est bien incluse, quel que soit le fuseau (une année entière : jusqu'au 1er janvier suivant, la nuit du 31 décembre finit le 1er)
      const fin = annee ? `${annee + 1}-01-01` : jour(new Date(Date.now() + 86_400_000));
      const pagesMax = annee ? 40 : 10;
      const nuits = await toutesLesPages("/v2/usercollection/sleep", jeton, debut, fin, pagesMax);
      const spo2 = await toutesLesPages("/v2/usercollection/daily_spo2", jeton, debut, fin, pagesMax).catch((e) => {
        if (e instanceof JetonRefuse || e instanceof TropDeRequetes) throw e;
        return []; // la SpO₂ n'existe pas sur tous les modèles de bague : on garde le reste
      });
      return [...lignesSommeilOura(nuits), ...lignesSpo2Oura(spo2)];
    };
    let lignes: LigneSanteOura[];
    try {
      lignes = await lancer(access);
    } catch (e) {
      if (!(e instanceof JetonRefuse)) throw e;
      // Jeton refusé malgré tout : un seul renouvellement, puis on abandonne (accès retiré chez Oura)
      lignes = await lancer(await renouveler(sb, user.id, jetons.refresh_token));
    }

    for (let i = 0; i < lignes.length; i += 400) {
      const lot = lignes.slice(i, i + 400).map((l) => ({ user_id: user.id, date: l.date, metric: l.metric, value: l.value, source: "oura" }));
      const { error } = await sb.from("health_metrics").upsert(lot, { onConflict: "user_id,date,metric,source" });
      if (error) {
        console.error("Upsert health_metrics oura failed:", error.code || "");
        await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
        return json({ error: "insert_failed" }, 500);
      }
    }
    await sb.from("connexions_app").update({ last_sync_at: new Date().toISOString(), last_sync_status: "ok" }).eq("id", conn.id);
    return json({ ok: true, lignes: lignes.length, jours: new Set(lignes.map((l) => l.date)).size });
  } catch (e) {
    if (e instanceof JetonRefuse) return json({ error: "oura_unauthorized" }, 409);
    if (e instanceof TropDeRequetes) return json({ error: "rate_limited" }, 429);
    console.error("oura-sync unhandled:", (e as Error)?.message?.slice(0, 80) ?? "erreur");
    return json({ error: "unexpected" }, 500);
  }
});
