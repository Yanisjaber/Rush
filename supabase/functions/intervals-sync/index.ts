// ============================================================
// Edge Function : intervals-sync
//
// Appelée par l'app (POST, JWT Supabase) :
//   { "action": "sync" }        → importe les activités des 60 derniers jours dans `activities` (source « intervals », sans doubler une sortie déjà là)
//                                  et le bien-être des 90 derniers jours (poids, FC de repos, HRV, sommeil, SpO₂, VO2max) dans `health_metrics`
//   { "action": "sync", "annee": 2021 } → pareil, mais pour toute l'année 2021 (l'app l'appelle année par année pour importer tout l'historique)
//   { "action": "disconnect" }  → révoque l'accès chez Intervals.icu, retire la connexion et ce qui en vient
//
// Les activités qu'Intervals.icu a reçues de Strava ne sont pas lisibles par son API : on les ignore (Strava les donne directement).
// Le jeton est lu dans Vault (service_role) et ne quitte jamais cette fonction. Intervals.icu n'a pas de jeton de renouvellement :
// si l'accès est refusé (401/403), l'app demande de reconnecter.
// Déploiement : supabase functions deploy intervals-sync
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { corsHeadersFor } from "../_shared/cors.ts";
import { lireJetons } from "../_shared/jetons.ts";
import { lignesBienEtreIntervals, lignesSeancesIntervals } from "../_shared/intervals.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API = "https://intervals.icu/api/v1";
const UA = "Mozilla/5.0 (compatible; Rush/1.0)";

class AccesRefuse extends Error {}
class TropDeRequetes extends Error {}

async function lire(chemin: string, jeton: string, params: Record<string, string>): Promise<any[]> {
  const res = await fetch(`${API}${chemin}?${new URLSearchParams(params).toString()}`, { headers: { Authorization: `Bearer ${jeton}`, Accept: "application/json", "User-Agent": UA } });
  if (res.status === 401 || res.status === 403) throw new AccesRefuse();
  if (res.status === 429) throw new TropDeRequetes();
  if (!res.ok) {
    console.error("Intervals", chemin, "statut", res.status);
    throw new Error(`intervals_${res.status}`);
  }
  const corps = await res.json().catch(() => []);
  return Array.isArray(corps) ? corps : [];
}

const jour = (d: Date) => d.toISOString().slice(0, 10);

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
    if (action !== "sync" && action !== "disconnect") return json({ error: "invalid_action" }, 400);

    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: conn } = await sb.from("connexions_app").select("id").eq("user_id", user.id).eq("app", "intervals").maybeSingle();
    if (!conn) return json({ error: "not_connected" }, 404);
    const token = (await lireJetons(sb, user.id, "intervals"))?.access_token;

    if (action === "disconnect") {
      // Révocation chez Intervals.icu (meilleur effort : si ça échoue, on retire quand même tout chez nous)
      if (token) await fetch(`${API}/disconnect-app`, { method: "DELETE", headers: { Authorization: `Bearer ${token}`, "User-Agent": UA } }).catch(() => null);
      await sb.from("activities").delete().eq("user_id", user.id).eq("source", "intervals");
      await sb.from("health_metrics").delete().eq("user_id", user.id).eq("source", "intervals");
      const { error } = await sb.from("connexions_app").delete().eq("user_id", user.id).eq("app", "intervals");
      if (error) return json({ error: "delete_connexions_app_failed" }, 500);
      return json({ ok: true });
    }
    if (!token) return json({ error: "no_token" }, 409);

    // « 0 » = l'athlète du jeton
    const debutActivites = annee ? `${annee}-01-01` : jour(new Date(Date.now() - 60 * 86_400_000));
    const finActivites = annee ? `${annee}-12-31` : jour(new Date(Date.now() + 86_400_000));
    const activites = await lire("/athlete/0/activities", token, { oldest: `${debutActivites}T00:00:00`, newest: `${finActivites}T23:59:59` });
    let bienEtre: any[] = [];
    try {
      bienEtre = await lire("/athlete/0/wellness", token, annee ? { oldest: `${annee}-01-01`, newest: `${annee}-12-31` } : { oldest: jour(new Date(Date.now() - 90 * 86_400_000)), newest: jour(new Date()) });
    } catch (e) {
      if (e instanceof AccesRefuse || e instanceof TropDeRequetes) throw e; // le bien-être est une permission à part : sans lui, on garde les activités
    }

    // Les sorties déjà là, à 10 jours près autour de la période lue (pour ne rien doubler)
    const depuis = annee ? new Date(Date.parse(`${annee}-01-01`) - 10 * 86_400_000).toISOString() : new Date(Date.now() - 70 * 86_400_000).toISOString();
    const jusqua = annee ? new Date(Date.parse(`${annee}-12-31`) + 10 * 86_400_000).toISOString() : new Date(Date.now() + 10 * 86_400_000).toISOString();
    const { data: existantes, error: errLecture } = await sb.from("activities").select("start_date_local, elapsed_time, moving_time, client_id, source").eq("user_id", user.id).gte("start_date_local", depuis).lte("start_date_local", jusqua).limit(5000);
    if (errLecture) return json({ error: "read_activities_failed" }, 500);
    const dejaImportes = new Set((existantes ?? []).filter((x: any) => x.source === "intervals" && x.client_id).map((x: any) => x.client_id as string));
    const { lignes, doublons, ignorees } = lignesSeancesIntervals(activites, existantes ?? [], dejaImportes);

    for (let i = 0; i < lignes.length; i += 100) {
      const lot = lignes.slice(i, i + 100).map((l) => ({ ...l, user_id: user.id }));
      const { error } = await sb.from("activities").insert(lot);
      if (error && error.code !== "23505") {
        console.error("Insert activities intervals failed:", error.code || "");
        await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
        return json({ error: "insert_failed" }, 500);
      }
    }
    const sante = lignesBienEtreIntervals(bienEtre);
    for (let i = 0; i < sante.length; i += 400) {
      const lot = sante.slice(i, i + 400).map((l) => ({ user_id: user.id, date: l.date, metric: l.metric, value: l.value, source: "intervals" }));
      const { error } = await sb.from("health_metrics").upsert(lot, { onConflict: "user_id,date,metric,source" });
      if (error) {
        console.error("Upsert health_metrics intervals failed:", error.code || "");
        await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
        return json({ error: "insert_failed" }, 500);
      }
    }
    await sb.from("connexions_app").update({ last_sync_at: new Date().toISOString(), last_sync_status: "ok" }).eq("id", conn.id);
    return json({ ok: true, lus: activites.length, ajoutees: lignes.length, doublons, ignorees, jours: new Set(sante.map((l) => l.date)).size });
  } catch (e) {
    if (e instanceof AccesRefuse) return json({ error: "intervals_unauthorized" }, 409);
    if (e instanceof TropDeRequetes) return json({ error: "rate_limited" }, 429);
    console.error("intervals-sync unhandled:", (e as Error)?.message?.slice(0, 80) ?? "erreur");
    return json({ error: "unexpected" }, 500);
  }
});
