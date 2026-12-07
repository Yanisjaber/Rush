// Withings : signature des appels (HMAC-SHA256, clé = client_secret) et transformation des réponses en lignes `health_metrics`.
// Fonctions pures à part le calcul de la signature (WebCrypto, présent dans Deno et Node) : testées depuis native/tests/sante/withings.test.ts.
// Les jetons ne sont jamais ici : ils vivent dans Vault (voir jetons.ts).

/**
 * Signature hexadécimale de `valeurs` avec le secret du client. Les valeurs sont jointes par des virgules, dans l'ordre alphabétique de leurs clés :
 * getnonce → action, client_id, timestamp ; requesttoken → action, client_id, nonce.
 */
export async function signerWithings(valeurs: readonly string[], secret: string): Promise<string> {
  const enc = new TextEncoder();
  const cle = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", cle, enc.encode(valeurs.join(",")));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface LigneSanteWithings {
  date: string;
  metric: string;
  value: number;
  source: "withings";
}

/** Types de mesure Withings (Measure - Getmeas) retenus → mesure de Rush, avec les bornes du catalogue de santé. */
const MESURES: Record<number, { metric: string; min: number; max: number }> = {
  1: { metric: "poids_kg", min: 20, max: 400 }, //            Weight (kg)
  6: { metric: "masse_grasse_pct", min: 2, max: 70 }, //      Fat Ratio (%)
  76: { metric: "masse_musculaire_kg", min: 5, max: 150 }, // Muscle Mass (kg)
};

/** Valeur réelle d'une mesure Withings : value × 10^unit (7500 avec unit -2 → 75 kg). */
export const valeurMesure = (m: { value: number; unit: number }): number => Number(m.value) * Math.pow(10, Number(m.unit));

/** Le jour AAAA-MM-JJ d'un instant Unix dans un fuseau (celui de la mesure ; Europe/Paris si Withings n'en donne pas ou s'il est inconnu). */
export function jourDansFuseau(unix: number, fuseau?: string | null): string {
  const instant = new Date(unix * 1000);
  for (const tz of [fuseau, "Europe/Paris"]) {
    if (!tz) continue;
    try {
      // « en-CA » écrit la date en AAAA-MM-JJ
      return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
    } catch (_e) { /* fuseau inconnu : on essaie le suivant */ }
  }
  return instant.toISOString().slice(0, 10);
}

/** Minutes depuis minuit d'un instant Unix dans un fuseau. */
export function minutesDansFuseau(unix: number, fuseau?: string | null): number | null {
  for (const tz of [fuseau, "Europe/Paris"]) {
    if (!tz) continue;
    try {
      const p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(unix * 1000));
      const h = Number(p.find((x) => x.type === "hour")?.value);
      const m = Number(p.find((x) => x.type === "minute")?.value);
      if (Number.isFinite(h) && Number.isFinite(m)) return h * 60 + m;
    } catch (_e) { /* fuseau inconnu */ }
  }
  return null;
}

const arrondi1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Les groupes de mesures de Getmeas (poids, masse grasse, masse musculaire) → une ligne par jour et par mesure, la plus récente du jour.
 * Seules les mesures réelles (category 1) sont gardées ; une valeur hors bornes est ignorée, pas le reste.
 */
// deno-lint-ignore no-explicit-any
export function lignesMesuresWithings(groupes: any, fuseau?: string | null): LigneSanteWithings[] {
  const dernier = new Map<string, { t: number; ligne: LigneSanteWithings }>();
  for (const g of Array.isArray(groupes) ? groupes : []) {
    if (!g || Number(g.category ?? 1) !== 1) continue;
    const t = Number(g.date);
    if (!Number.isFinite(t) || t <= 0) continue;
    const date = jourDansFuseau(t, fuseau);
    for (const m of Array.isArray(g.measures) ? g.measures : []) {
      const def = MESURES[Number(m?.type)];
      const v = def ? valeurMesure(m) : NaN;
      if (!def || !Number.isFinite(v) || v < def.min || v > def.max) continue;
      const cle = `${date}|${def.metric}`;
      if (!dernier.has(cle) || dernier.get(cle)!.t < t) dernier.set(cle, { t, ligne: { date, metric: def.metric, value: arrondi1(v), source: "withings" } });
    }
  }
  return [...dernier.values()].map((x) => x.ligne).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.metric < b.metric ? -1 : 1));
}

/**
 * Les nuits de Sleep v2 - Getsummary → lignes de sommeil (mêmes noms de mesures qu'Apple Santé). Les durées de Withings sont en secondes.
 * Pas de HRV ni de FC : celles de Withings ne sont pas les mêmes que Garmin ou Apple, on ne les mélange pas dans une série.
 */
// deno-lint-ignore no-explicit-any
export function lignesSommeilWithings(series: any, fuseauParDefaut?: string | null): LigneSanteWithings[] {
  const lignes: LigneSanteWithings[] = [];
  for (const s of Array.isArray(series) ? series : []) {
    const date = String(s?.date ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const d = s?.data ?? {};
    const min = (sec: unknown): number | null => (sec == null || !Number.isFinite(Number(sec)) ? null : Math.round(Number(sec) / 60));
    const profond = min(d.deepsleepduration);
    const leger = min(d.lightsleepduration);
    const rem = min(d.remsleepduration);
    const eveil = min(d.wakeupduration);
    const total = min(d.total_sleep_time) ?? (profond != null || leger != null || rem != null ? (profond ?? 0) + (leger ?? 0) + (rem ?? 0) : null);
    const ajouter = (metric: string, v: number | null, borne: [number, number]) => {
      if (v != null && v >= borne[0] && v <= borne[1]) lignes.push({ date, metric, value: v, source: "withings" });
    };
    ajouter("sommeil_total_min", total, [1, 1440]);
    ajouter("sommeil_profond_min", profond, [0, 1440]);
    ajouter("sommeil_leger_min", leger, [0, 1440]);
    ajouter("sommeil_rem_min", rem, [0, 1440]);
    ajouter("sommeil_eveil_min", eveil, [0, 1440]);
    const tz = String(s?.timezone ?? fuseauParDefaut ?? "") || null;
    if (Number.isFinite(Number(s?.startdate))) ajouter("sommeil_debut_min", minutesDansFuseau(Number(s.startdate), tz), [0, 1439]);
    if (Number.isFinite(Number(s?.enddate))) ajouter("sommeil_fin_min", minutesDansFuseau(Number(s.enddate), tz), [0, 1439]);
  }
  return lignes;
}
