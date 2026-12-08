// ============================================================
// Edge Function : wahoo-sync
//
// Appelée par l'app (POST, JWT Supabase) :
//   { "action": "sync" }        → importe dans `activities` (source « wahoo ») les séances terminées récentes
//   { "action": "sync", "page": 3 } → importe la page 3 de TOUT l'historique (30 séances par page, de la plus récente à la plus ancienne) et dit s'il y a une suite :
//                                  { suite: true, page } (l'app rappelle avec cette page). Wahoo ne filtre pas par date, et limite le rythme : on avance page par page.
//   { "action": "disconnect" }  → révoque l'accès chez Wahoo, retire la connexion et les séances venues de Wahoo
//
// Le jeton d'accès Wahoo dure 2 heures : il est renouvelé ici, et le NOUVEAU jeton de renouvellement remplace l'ancien
// (Wahoo révoque l'ancien dès qu'on fait un appel avec le nouveau). On ne renouvelle qu'au moment d'un appel. Les jetons restent dans Vault.
// Bac à sable : 25 requêtes / 5 min, 250 / jour. Un synchro = 1 liste + au plus 12 détails (seulement pour les séances pas encore importées).
// Déploiement : supabase functions deploy wahoo-sync
// Secrets : WAHOO_CLIENT_ID, WAHOO_CLIENT_SECRET
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { corsHeadersFor } from "../_shared/cors.ts";
import { ecrireJetons, lireJetons } from "../_shared/jetons.ts";
import { lignesSeancesWahoo, sportDepuisWahoo } from "../_shared/wahoo.ts";

const CLIENT_ID = Deno.env.get("WAHOO_CLIENT_ID") ?? "";
const CLIENT_SECRET = Deno.env.get("WAHOO_CLIENT_SECRET") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API = "https://api.wahooligan.com/v1";
const TOKEN_URL = "https://api.wahooligan.com/oauth/token";
const MAX_DETAILS = 12;
const PAR_PAGE = 30;

class JetonRefuse extends Error {}
class TropDeRequetes extends Error {}

async function lire(chemin: string, jeton: string, params: Record<string, string> = {}): Promise<any> {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${API}${chemin}${q ? `?${q}` : ""}`, { headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" } });
  if (res.status === 401) throw new JetonRefuse();
  if (res.status === 429) throw new TropDeRequetes();
  if (!res.ok) {
    console.error("Wahoo", chemin.replace(/\d+/g, "#"), "statut", res.status);
    throw new Error(`wahoo_${res.status}`);
  }
  return await res.json().catch(() => ({}));
}

/** Renouvelle le jeton d'accès et range les DEUX nouveaux jetons. */
async function renouveler(sb: any, userId: string, refresh: string): Promise<string> {
  const params = new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, grant_type: "refresh_token", refresh_token: refresh });
  const res = await fetch(`${TOKEN_URL}?${params.toString()}`, { method: "POST" });
  const t: any = await res.json().catch(() => null);
  if (!t?.access_token || !t?.refresh_token) {
    console.error("Wahoo renouvellement refusé, statut", res.status);
    throw new JetonRefuse();
  }
  await ecrireJetons(sb, userId, "wahoo", { access_token: t.access_token, refresh_token: t.refresh_token }, new Date(Date.now() + (Number(t.expires_in) || 7200) * 1000).toISOString());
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
    // `page` : l'historique complet, une page de 30 séances à la fois (au lieu des 60 derniers jours)
    const pageBrute = Number(corps?.page);
    const pageHistorique = Number.isInteger(pageBrute) && pageBrute >= 1 && pageBrute <= 1000 ? pageBrute : null;

    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: conn } = await sb.from("connexions_app").select("id, expires_at").eq("user_id", user.id).eq("app", "wahoo").maybeSingle();
    if (!conn) return json({ error: "not_connected" }, 404);
    if (action !== "sync" && action !== "disconnect") return json({ error: "invalid_action" }, 400);
    if (!CLIENT_ID || !CLIENT_SECRET) return json({ error: "not_configured" }, 500);

    const jetons = await lireJetons(sb, user.id, "wahoo");

    if (action === "disconnect") {
      // On révoque chez Wahoo (meilleur effort : si le jeton est déjà mort, on retire quand même tout chez nous)
      if (jetons?.access_token) {
        try {
          await fetch(`${API}/permissions`, { method: "DELETE", headers: { Authorization: `Bearer ${jetons.access_token}` } });
        } catch (_e) { /* réseau : on continue */ }
      }
      await sb.from("activities").delete().eq("user_id", user.id).eq("source", "wahoo");
      const { error } = await sb.from("connexions_app").delete().eq("user_id", user.id).eq("app", "wahoo");
      if (error) return json({ error: "delete_connexions_app_failed" }, 500);
      return json({ ok: true });
    }

    if (!jetons?.refresh_token) return json({ error: "no_token" }, 409);
    let access = jetons.access_token ?? "";
    // Jeton absent ou proche de la fin (moins de 2 minutes) : on le renouvelle avant de s'en servir
    if (!access || !conn.expires_at || new Date(conn.expires_at).getTime() - Date.now() < 2 * 60_000) access = await renouveler(sb, user.id, jetons.refresh_token);

    // Ce que « lancer » apprend en plus des séances (historique : y a-t-il une suite ?)
    let suiteHistorique: { suite: boolean; page: number } | null = null;
    let existantes: any[] = [];
    let dejaImportes = new Set<string>();

    const lancer = async (jeton: string): Promise<any[]> => {
      // Normal : les 30 dernières séances (la liste est triée de la plus récente à la plus ancienne), sur les 60 derniers jours.
      // Historique : la page demandée, sans limite de date.
      const liste = await lire("/workouts", jeton, { page: String(pageHistorique ?? 1), per_page: String(PAR_PAGE) });
      const toutes: any[] = Array.isArray(liste.workouts) ? liste.workouts : [];
      const limite = pageHistorique ? 0 : Date.now() - 60 * 86_400_000;
      const recentes = toutes.filter((w: any) => Date.parse(String(w?.starts)) >= limite && sportDepuisWahoo(w?.workout_type_id));

      // Les sorties déjà dans Rush autour de cette période (pour ne rien doubler)
      const dates = recentes.map((w: any) => Date.parse(String(w?.starts))).filter((t: number) => Number.isFinite(t));
      const depuis = pageHistorique ? new Date((dates.length ? Math.min(...dates) : Date.now()) - 3 * 86_400_000).toISOString() : new Date(Date.now() - 70 * 86_400_000).toISOString();
      const jusqua = pageHistorique ? new Date((dates.length ? Math.max(...dates) : Date.now()) + 3 * 86_400_000).toISOString() : new Date(Date.now() + 10 * 86_400_000).toISOString();
      const { data, error: errLecture } = await sb.from("activities").select("start_date_local, elapsed_time, moving_time, client_id, source").eq("user_id", user.id).gte("start_date_local", depuis).lte("start_date_local", jusqua).limit(5000);
      if (errLecture) throw new Error("read_activities_failed");
      existantes = data ?? [];
      dejaImportes = new Set(existantes.filter((x: any) => x.source === "wahoo" && x.client_id).map((x: any) => x.client_id as string));

      const completes: any[] = [];
      let details = 0;
      let reste = 0;
      for (const w of recentes) {
        if (dejaImportes.has(`wahoo-${w?.id}`)) continue;
        if (w?.workout_summary) {
          completes.push(w);
        } else if (details < MAX_DETAILS) {
          // La liste ne donne pas toujours le résumé : on le demande séance par séance (seulement pour les nouvelles)
          details++;
          completes.push(await lire(`/workouts/${encodeURIComponent(String(w?.id))}`, jeton));
        } else {
          reste++;
        }
      }
      if (pageHistorique) {
        // Des séances de cette page attendent encore leur détail (limite de rythme de Wahoo) : on rappelle la même page, les faites seront sautées.
        if (reste > 0) suiteHistorique = { suite: true, page: pageHistorique };
        else if (toutes.length >= PAR_PAGE) suiteHistorique = { suite: true, page: pageHistorique + 1 };
        else suiteHistorique = { suite: false, page: pageHistorique };
      }
      return completes;
    };
    let seances: any[];
    try {
      seances = await lancer(access);
    } catch (e) {
      if ((e as Error)?.message === "read_activities_failed") return json({ error: "read_activities_failed" }, 500);
      if (!(e instanceof JetonRefuse)) throw e;
      // Jeton refusé malgré tout : un seul renouvellement, puis on abandonne (accès retiré chez Wahoo)
      seances = await lancer(await renouveler(sb, user.id, jetons.refresh_token));
    }

    const { lignes, doublons, ignorees } = lignesSeancesWahoo(seances, existantes ?? [], dejaImportes);
    for (let i = 0; i < lignes.length; i += 100) {
      const lot = lignes.slice(i, i + 100).map((l) => ({ ...l, user_id: user.id }));
      const { error } = await sb.from("activities").insert(lot);
      if (error && error.code !== "23505") {
        console.error("Insert activities wahoo failed:", error.code || "");
        await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
        return json({ error: "insert_failed" }, 500);
      }
    }
    await sb.from("connexions_app").update({ last_sync_at: new Date().toISOString(), last_sync_status: "ok" }).eq("id", conn.id);
    return json({ ok: true, lus: seances.length, ajoutees: lignes.length, doublons, ignorees, ...((suiteHistorique as { suite: boolean; page: number } | null) ?? {}) });
  } catch (e) {
    if (e instanceof JetonRefuse) return json({ error: "wahoo_unauthorized" }, 409);
    if (e instanceof TropDeRequetes) return json({ error: "rate_limited" }, 429);
    console.error("wahoo-sync unhandled:", (e as Error)?.message?.slice(0, 80) ?? "erreur");
    return json({ error: "unexpected" }, 500);
  }
});
