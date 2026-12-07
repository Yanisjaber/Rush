// ============================================================
// Edge Function : withings-sync
//
// Appelée par l'app (POST, JWT Supabase) :
//   { "action": "sync" }        → importe dans `health_metrics` (source « withings ») les 90 derniers jours de poids, masse grasse et masse
//                                  musculaire, et les nuits des 30 derniers jours
//   { "action": "disconnect" }  → retire la connexion et les mesures venues de Withings
//
// Le jeton d'accès Withings dure 3 h : il est renouvelé ici quand il approche de la fin, et le NOUVEAU jeton de renouvellement remplace l'ancien
// (Withings en émet un nouveau à chaque renouvellement ; ne pas le garder fait perdre l'accès). Les jetons restent dans Vault, jamais renvoyés à l'app.
// Déploiement : supabase functions deploy withings-sync
// Secrets : WITHINGS_CLIENT_ID, WITHINGS_CLIENT_SECRET
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { corsHeadersFor } from "../_shared/cors.ts";
import { ecrireJetons, lireJetons } from "../_shared/jetons.ts";
import { lignesMesuresWithings, lignesSommeilWithings, type LigneSanteWithings } from "../_shared/withings.ts";

const CLIENT_ID = Deno.env.get("WITHINGS_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("WITHINGS_CLIENT_SECRET") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API = "https://wbsapi.withings.net";
// Statuts Withings qui veulent dire « jeton refusé » (la doc se contredit sur 100 ; 343 = jeton absent ou invalide)
const STATUTS_JETON = new Set([100, 101, 102, 200, 343, 401]);
const jourIso = (d: Date) => d.toISOString().slice(0, 10);

class JetonRefuse extends Error {}
class TropDeRequetes extends Error {}

async function appeler(chemin: string, jeton: string, params: Record<string, string>): Promise<any> {
  const res = await fetch(`${API}${chemin}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params).toString(),
  });
  const json: any = await res.json().catch(() => null);
  const statut = Number(json?.status);
  if (statut === 0) return json.body ?? {};
  if (statut === 601) throw new TropDeRequetes();
  if (STATUTS_JETON.has(statut) || res.status === 401) throw new JetonRefuse();
  console.error("Withings", chemin, "statut", Number.isFinite(statut) ? statut : res.status);
  throw new Error(`withings_${Number.isFinite(statut) ? statut : res.status}`);
}

/** Toutes les pages d'une réponse paginée (more / offset), 10 pages au plus. */
async function toutesLesPages(chemin: string, jeton: string, params: Record<string, string>, cle: string): Promise<{ elements: any[]; fuseau: string | null }> {
  const elements: any[] = [];
  let fuseau: string | null = null;
  let offset = 0;
  for (let page = 0; page < 10; page++) {
    const corps = await appeler(chemin, jeton, offset ? { ...params, offset: String(offset) } : params);
    if (Array.isArray(corps[cle])) elements.push(...corps[cle]);
    if (typeof corps.timezone === "string") fuseau = corps.timezone;
    if (!(corps.more === 1 || corps.more === true) || !Number.isFinite(Number(corps.offset))) break;
    offset = Number(corps.offset);
  }
  return { elements, fuseau };
}

/** Renouvelle le jeton d'accès (variante avec client_secret de la doc) et range les DEUX nouveaux jetons. */
async function renouveler(sb: any, userId: string, refresh: string): Promise<string> {
  const res = await fetch(`${API}/v2/oauth2`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ action: "requesttoken", client_id: CLIENT_ID, client_secret: CLIENT_SECRET, grant_type: "refresh_token", refresh_token: refresh }).toString(),
  });
  const json: any = await res.json().catch(() => null);
  const t = json?.status === 0 ? json.body : null;
  if (!t?.access_token || !t?.refresh_token) {
    console.error("Withings renouvellement refusé, statut", json?.status ?? res.status);
    throw new JetonRefuse();
  }
  await ecrireJetons(sb, userId, "withings", { access_token: t.access_token, refresh_token: t.refresh_token }, new Date(Date.now() + (Number(t.expires_in) || 10_800) * 1000).toISOString());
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
    const action = String((await req.json().catch(() => ({})))?.action || "sync");

    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: conn } = await sb.from("connexions_app").select("id, expires_at").eq("user_id", user.id).eq("app", "withings").maybeSingle();
    if (!conn) return json({ error: "not_connected" }, 404);

    if (action === "disconnect") {
      await sb.from("health_metrics").delete().eq("user_id", user.id).eq("source", "withings");
      const { error } = await sb.from("connexions_app").delete().eq("user_id", user.id).eq("app", "withings");
      if (error) return json({ error: "delete_connexions_app_failed" }, 500);
      return json({ ok: true });
    }
    if (action !== "sync") return json({ error: "invalid_action" }, 400);
    if (!CLIENT_ID || !CLIENT_SECRET) return json({ error: "not_configured" }, 500);

    const jetons = await lireJetons(sb, user.id, "withings");
    if (!jetons?.refresh_token) return json({ error: "no_token" }, 409);
    let access = jetons.access_token ?? "";
    // Jeton absent ou proche de la fin (moins de 5 minutes) : on le renouvelle avant de s'en servir
    if (!access || !conn.expires_at || new Date(conn.expires_at).getTime() - Date.now() < 5 * 60_000) access = await renouveler(sb, user.id, jetons.refresh_token);

    const lancer = async (jeton: string) => {
      const maintenant = Math.floor(Date.now() / 1000);
      const mesures = await toutesLesPages("/measure", jeton, { action: "getmeas", meastypes: "1,6,76", category: "1", startdate: String(maintenant - 90 * 86_400), enddate: String(maintenant) }, "measuregrps");
      const nuits = await toutesLesPages("/v2/sleep", jeton, {
        action: "getsummary", startdateymd: jourIso(new Date(Date.now() - 30 * 86_400_000)), enddateymd: jourIso(new Date()),
        data_fields: "total_sleep_time,deepsleepduration,lightsleepduration,remsleepduration,wakeupduration",
      }, "series");
      return [...lignesMesuresWithings(mesures.elements, mesures.fuseau), ...lignesSommeilWithings(nuits.elements, nuits.fuseau)];
    };
    let lignes: LigneSanteWithings[];
    try {
      lignes = await lancer(access);
    } catch (e) {
      if (!(e instanceof JetonRefuse)) throw e;
      // Jeton refusé malgré tout : un seul renouvellement, puis on abandonne (jeton révoqué par l'utilisateur chez Withings)
      lignes = await lancer(await renouveler(sb, user.id, jetons.refresh_token));
    }

    for (let i = 0; i < lignes.length; i += 400) {
      const lot = lignes.slice(i, i + 400).map((l) => ({ user_id: user.id, date: l.date, metric: l.metric, value: l.value, source: "withings" }));
      const { error } = await sb.from("health_metrics").upsert(lot, { onConflict: "user_id,date,metric,source" });
      if (error) {
        console.error("Upsert health_metrics withings failed:", error.code || "");
        await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
        return json({ error: "insert_failed" }, 500);
      }
    }
    await sb.from("connexions_app").update({ last_sync_at: new Date().toISOString(), last_sync_status: "ok" }).eq("id", conn.id);
    return json({ ok: true, lignes: lignes.length, jours: new Set(lignes.map((l) => l.date)).size });
  } catch (e) {
    if (e instanceof JetonRefuse) {
      // L'accès a été retiré (ou le jeton ne se renouvelle plus) : l'app demande de reconnecter
      return json({ error: "withings_unauthorized" }, 409);
    }
    if (e instanceof TropDeRequetes) return json({ error: "rate_limited" }, 429);
    console.error("withings-sync unhandled:", (e as Error)?.message?.slice(0, 80) ?? "erreur");
    return json({ error: "unexpected" }, 500);
  }
});
