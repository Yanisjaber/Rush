// ============================================================
// Edge Function : polar-sync
//
// Appelée par l'app (POST, JWT Supabase) :
//   { "action": "sync" }        → importe les séances Polar des 30 derniers jours (la limite de Polar) dans `activities` (source « polar »),
//                                  sans doubler une sortie déjà là (Strava, Apple Santé, saisie)
//   { "action": "disconnect" }  → révoque le jeton chez Polar, retire la connexion et les séances Polar (contrat Polar, art. 3.3)
//
// Le jeton Polar est lu dans Vault (service_role) et ne quitte jamais cette fonction.
// Déploiement : supabase functions deploy polar-sync
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { corsHeadersFor } from "../_shared/cors.ts";
import { lireJetons } from "../_shared/jetons.ts";
import { lignesSeancesPolar } from "../_shared/polar.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const API = "https://www.polaraccesslink.com/v3";

Deno.serve(async (req) => {
  const cors = corsHeadersFor(req);
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "").trim();
    const { data: { user }, error: authErr } = await createClient(SUPABASE_URL, SUPABASE_ANON_KEY).auth.getUser(jwt);
    if (authErr || !user) return json({ error: "unauthorized" }, 401);
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "sync");

    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: conn } = await sb.from("connexions_app").select("id, external_id").eq("user_id", user.id).eq("app", "polar").maybeSingle();
    if (!conn) return json({ error: "not_connected" }, 404);
    const jetons = await lireJetons(sb, user.id, "polar");
    const token = jetons?.access_token;

    if (action === "disconnect") {
      // Révocation chez Polar (si ça échoue, on retire quand même la connexion chez nous : l'utilisateur a demandé à partir)
      if (token && conn.external_id) {
        await fetch(`${API}/users/${encodeURIComponent(conn.external_id)}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
      }
      await sb.from("activities").delete().eq("user_id", user.id).eq("source", "polar");
      const { error } = await sb.from("connexions_app").delete().eq("user_id", user.id).eq("app", "polar");
      if (error) return json({ error: "delete_connexions_app_failed" }, 500);
      return json({ ok: true });
    }
    if (action !== "sync") return json({ error: "invalid_action" }, 400);
    if (!token) return json({ error: "no_token" }, 409);

    const res = await fetch(`${API}/exercises`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
    if (res.status === 401 || res.status === 403) {
      await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
      return json({ error: "polar_unauthorized" }, 409);
    }
    if (res.status === 429) return json({ error: "rate_limited" }, 429);
    if (!res.ok) {
      console.error("Polar exercises failed:", res.status);
      await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
      return json({ error: `polar_${res.status}` }, 502);
    }
    const exercices: any[] = await res.json().catch(() => []);
    if (!Array.isArray(exercices)) return json({ error: "bad_response" }, 502);

    const depuis = new Date(Date.now() - 40 * 86_400_000).toISOString();
    const { data: existantes, error: errLecture } = await sb.from("activities").select("start_date_local, elapsed_time, moving_time, client_id, source").eq("user_id", user.id).gte("start_date_local", depuis).limit(5000);
    if (errLecture) return json({ error: "read_activities_failed" }, 500);
    const dejaImportes = new Set((existantes ?? []).filter((x: any) => x.source === "polar" && x.client_id).map((x: any) => x.client_id as string));
    const { lignes, doublons, ignorees } = lignesSeancesPolar(exercices, existantes ?? [], dejaImportes);

    for (let i = 0; i < lignes.length; i += 100) {
      const lot = lignes.slice(i, i + 100).map((l) => ({ ...l, user_id: user.id }));
      const { error } = await sb.from("activities").insert(lot);
      if (error && error.code !== "23505") {
        console.error("Insert activities polar failed:", error.code || "");
        await sb.from("connexions_app").update({ last_sync_status: "error" }).eq("id", conn.id);
        return json({ error: "insert_failed" }, 500);
      }
    }
    await sb.from("connexions_app").update({ last_sync_at: new Date().toISOString(), last_sync_status: "ok" }).eq("id", conn.id);
    return json({ ok: true, lus: exercices.length, ajoutees: lignes.length, doublons, ignorees });
  } catch (e) {
    console.error("polar-sync unhandled:", (e as Error)?.name ?? "erreur");
    return json({ error: "unexpected" }, 500);
  }
});
