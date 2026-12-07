// ============================================================
// Edge Function : admin-stats
//
// Chiffres du tableau de bord admin (LECTURE SEULE : aucune écriture, aucune action).
//
// Appel (POST, JWT Supabase dans Authorization) → { ok: true, ...chiffres }
//
// Sécurité :
//   - seuls les comptes listés dans le secret ADMIN_USER_IDS (identifiants séparés par des virgules)
//     reçoivent des chiffres ; tout autre compte reçoit 403, sans détail ;
//   - les e-mails sont MASQUÉS (s***@gmail.com) avant de quitter la fonction ;
//   - aucun jeton OAuth, aucune clé, aucun contenu d'activité n'est renvoyé.
//
// Déploiement : supabase functions deploy admin-stats
// Secrets : SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_USER_IDS
// ============================================================
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.117.3";
import { corsHeadersFor } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ADMINS = (Deno.env.get("ADMIN_USER_IDS") || "").split(",").map((s) => s.trim()).filter(Boolean);

const JOUR_MS = 86_400_000;

/** « sami.jaber@gmail.com » → « s***@gmail.com ». */
export function masquerEmail(email: string | null | undefined): string {
  const e = String(email || "");
  const at = e.indexOf("@");
  if (at < 1) return "—";
  return e[0] + "***" + e.slice(at);
}

Deno.serve((req) => gerer(req, corsHeadersFor(req)));

async function gerer(req: Request, cors: Record<string, string>): Promise<Response> {
  const json = (body: any, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    // 1) Qui appelle ?
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "").trim();
    if (!jwt) return json({ error: "missing_jwt" }, 401);
    const { data: { user }, error: authErr } = await createClient(SUPABASE_URL, SUPABASE_ANON_KEY).auth.getUser(jwt);
    if (authErr || !user) return json({ error: "invalid_jwt" }, 401);
    // 2) Est-ce un admin ? (pas de liste = personne)
    if (!ADMINS.includes(user.id)) return json({ error: "forbidden" }, 403);

    const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const maintenant = Date.now();
    const il_y_a = (j: number) => new Date(maintenant - j * JOUR_MS).toISOString();

    // 3) Comptes (Auth)
    const comptes: any[] = [];
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw error;
      comptes.push(...data.users);
      if (data.users.length < 200) break;
    }
    const actifs7 = comptes.filter((u) => u.last_sign_in_at && u.last_sign_in_at > il_y_a(7)).length;
    const nonConfirmes = comptes.filter((u) => !u.email_confirmed_at).length;
    const nouveaux7 = comptes.filter((u) => u.created_at > il_y_a(7)).length;

    // 4) Connexions par service (les jetons ne sont jamais lus : on ne prend que les colonnes de suivi)
    const { data: cx } = await sb.from("connexions_app")
      .select("user_id, app, last_sync_at, last_sync_status, last_sync_error, total_activities_synced");
    const services: Record<string, any> = {};
    for (const c of cx || []) {
      const s = (services[c.app] ||= { comptes: 0, erreurs: 0, derniere_synchro: null, seances: 0 });
      s.comptes++;
      if (c.last_sync_error) s.erreurs++;
      s.seances += c.total_activities_synced || 0;
      if (c.last_sync_at && (!s.derniere_synchro || c.last_sync_at > s.derniere_synchro)) s.derniere_synchro = c.last_sync_at;
    }

    // 5) Séances importées
    const compte = async (table: string, filtre?: (q: any) => any) => {
      let q = sb.from(table).select("*", { count: "exact", head: true });
      if (filtre) q = filtre(q);
      const { count } = await q;
      return count ?? 0;
    };
    const [seancesTotal, seances24h, messagesCoachTotal] = await Promise.all([
      compte("activities"),
      compte("activities", (q) => q.gte("created_at", il_y_a(1))),
      compte("chat_messages"),
    ]);

    // 6) Coach : usage des 30 derniers jours + dépense du mois
    const { data: usage } = await sb.from("coach_usage")
      .select("user_id, jour, messages")
      .gte("jour", il_y_a(30).slice(0, 10));
    const hier = il_y_a(1).slice(0, 10);
    const coach = {
      messages_24h: (usage || []).filter((u: any) => u.jour >= hier).reduce((a: number, u: any) => a + u.messages, 0),
      messages_30j: (usage || []).reduce((a: number, u: any) => a + u.messages, 0),
      comptes_30j: new Set((usage || []).map((u: any) => u.user_id)).size,
      depense_mois_usd: 0,
    };
    const mois = new Date().toISOString().slice(0, 7) + "-01";
    const { data: dep } = await sb.from("coach_depense").select("micro_usd").eq("mois", mois).maybeSingle();
    coach.depense_mois_usd = Math.round(((dep?.micro_usd || 0) / 1_000_000) * 100) / 100;

    // 7) Liste des comptes (e-mail masqué)
    const sourcesParCompte = new Map<string, string[]>();
    for (const c of cx || []) sourcesParCompte.set(c.user_id, [...(sourcesParCompte.get(c.user_id) || []), c.app]);
    const liste = comptes
      .sort((a, b) => (b.created_at > a.created_at ? 1 : -1))
      .slice(0, 100)
      .map((u) => ({
        email: masquerEmail(u.email),
        inscrit: u.created_at,
        derniere_connexion: u.last_sign_in_at || null,
        confirme: !!u.email_confirmed_at,
        sources: sourcesParCompte.get(u.id) || [],
      }));

    // 8) Inventaire des API : secrets posés (oui/non, jamais la valeur) + service joignable (simple requête sans clé)
    const posé = (...noms: string[]) => noms.every((n) => !!Deno.env.get(n));
    const ping = async (url: string) => {
      const t0 = Date.now();
      try {
        const r = await fetch(url, { method: "GET", signal: AbortSignal.timeout(4000) });
        return { joignable: r.status < 500, ms: Date.now() - t0 };
      } catch (_) {
        return { joignable: false, ms: null as number | null };
      }
    };
    const t0 = Date.now();
    await sb.from("user_profiles").select("user_id", { head: true, count: "exact" }).limit(1);
    const msBase = Date.now() - t0;
    const [pStrava, pPolar, pWithings, pAnthropic] = await Promise.all([
      ping("https://www.strava.com/api/v3/athlete"),
      ping("https://www.polaraccesslink.com/v3"),
      ping("https://wbsapi.withings.net/"),
      ping("https://api.anthropic.com/"),
    ]);
    const apis = [
      { nom: "Supabase (base, Auth)", role: "Données, comptes, Vault", secrets: posé("SUPABASE_SERVICE_ROLE_KEY"), joignable: true, ms: msBase },
      { nom: "Strava", role: "Import des séances + webhook", secrets: posé("STRAVA_CLIENT_ID", "STRAVA_CLIENT_SECRET"), webhook: posé("STRAVA_WEBHOOK_VERIFY_TOKEN", "STRAVA_WEBHOOK_SUBSCRIPTION_ID"), ...pStrava },
      { nom: "Polar", role: "Import des séances (30 j)", secrets: posé("POLAR_CLIENT_ID", "POLAR_CLIENT_SECRET"), ...pPolar },
      { nom: "Withings", role: "Poids, composition, sommeil", secrets: posé("WITHINGS_CLIENT_ID", "WITHINGS_CLIENT_SECRET"), ...pWithings },
      { nom: "Anthropic (Coach IA)", role: "Réponses du Coach", secrets: posé("ANTHROPIC_API_KEY"), ...pAnthropic },
      { nom: "Open Dossard", role: "Calendrier de courses", secrets: posé("OPENDOSSARD_EMAIL", "OPENDOSSARD_PASSWORD"), joignable: null, ms: null },
      { nom: "Whoop", role: "Non utilisé (secrets prévus)", secrets: posé("WHOOP_CLIENT_ID", "WHOOP_CLIENT_SECRET"), joignable: null, ms: null },
      { nom: "Oura", role: "Non utilisé (secrets prévus)", secrets: posé("OURA_CLIENT_ID", "OURA_CLIENT_SECRET"), joignable: null, ms: null },
      { nom: "Garmin", role: "Inactif (décision du 13 oct.)", secrets: false, joignable: null, ms: null },
      { nom: "Compte de démo", role: "Mode démo en lecture seule", secrets: posé("DEMO_EMAIL", "DEMO_PASSWORD"), joignable: null, ms: null },
      { nom: "Redirection des liens", role: "APP_REDIRECT_URL (retour OAuth, e-mails)", secrets: posé("APP_REDIRECT_URL"), joignable: null, ms: null },
    ];
    const fonctions = [
      "admin-stats", "coach-chat", "coach-zones", "delete-account", "demo-session", "disconnect-integration", "oauth-start",
      "opendossard", "polar-oauth-callback", "polar-sync", "strava-ingest", "strava-laps", "strava-oauth-callback",
      "strava-streams", "strava-trace", "strava-webhook", "withings-oauth-callback", "withings-sync",
    ];

    return json({
      ok: true,
      genere_a: new Date().toISOString(),
      comptes: { total: comptes.length, actifs_7j: actifs7, nouveaux_7j: nouveaux7, non_confirmes: nonConfirmes },
      seances: { total: seancesTotal, dernieres_24h: seances24h },
      services,
      coach: { ...coach, messages_total: messagesCoachTotal },
      liste,
      apis,
      fonctions,
    });
  } catch (e) {
    console.error("admin-stats", (e as Error)?.message);
    return json({ error: "internal" }, 500);
  }
}
