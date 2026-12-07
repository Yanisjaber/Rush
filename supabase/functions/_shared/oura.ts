// Oura : transformation des réponses de l'API v2 en lignes `health_metrics` (source « oura »). Fonctions pures, testées depuis native/tests/sante/oura.test.ts.
// Les jetons ne sont jamais ici : ils vivent dans Vault (voir jetons.ts).
// Les noms de champs viennent de la doc d'authentification d'Oura et d'un client tiers (la spec officielle n'a pas pu être lue) : lecture défensive,
// une valeur absente ou hors bornes est simplement ignorée.

export interface LigneSanteOura {
  date: string;
  metric: string;
  value: number;
  source: "oura";
}

const arrondi1 = (n: number) => Math.round(n * 10) / 10;
const secEnMin = (sec: unknown): number | null => (sec == null || !Number.isFinite(Number(sec)) ? null : Math.round(Number(sec) / 60));

/** L'heure locale d'une date ISO d'Oura (« 2026-12-02T07:05:00+01:00 ») en minutes depuis minuit : on lit l'heure telle qu'écrite, déjà locale. */
export function minutesLocales(iso: unknown): number | null {
  const m = /T(\d{2}):(\d{2})/.exec(String(iso ?? ""));
  if (!m) return null;
  const h = Number(m[1]);
  const mn = Number(m[2]);
  return h < 24 && mn < 60 ? h * 60 + mn : null;
}

/**
 * Les nuits de /v2/usercollection/sleep (celles de type « long_sleep » : ni siestes ni repos) → lignes de sommeil, au jour `day` (le jour du réveil).
 * Les durées d'Oura sont en secondes. Deux nuits le même jour : la plus longue.
 * average_hrv est une RMSSD en ms ; lowest_heart_rate (la plus basse de la nuit) sert de FC de repos, comme dans l'app Oura.
 */
// deno-lint-ignore no-explicit-any
export function lignesSommeilOura(nuits: any): LigneSanteOura[] {
  const meilleures = new Map<string, { total: number; lignes: LigneSanteOura[] }>();
  for (const s of Array.isArray(nuits) ? nuits : []) {
    if (!s || s.type !== "long_sleep") continue;
    const date = String(s.day ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const profond = secEnMin(s.deep_sleep_duration);
    const leger = secEnMin(s.light_sleep_duration);
    const rem = secEnMin(s.rem_sleep_duration);
    const total = secEnMin(s.total_sleep_duration) ?? (profond != null || leger != null || rem != null ? (profond ?? 0) + (leger ?? 0) + (rem ?? 0) : null);
    if (total == null) continue;
    const lignes: LigneSanteOura[] = [];
    const ajouter = (metric: string, v: number | null, borne: [number, number]) => {
      if (v != null && Number.isFinite(v) && v >= borne[0] && v <= borne[1]) lignes.push({ date, metric, value: v, source: "oura" });
    };
    ajouter("sommeil_total_min", total, [1, 1440]);
    ajouter("sommeil_profond_min", profond, [0, 1440]);
    ajouter("sommeil_leger_min", leger, [0, 1440]);
    ajouter("sommeil_rem_min", rem, [0, 1440]);
    ajouter("sommeil_eveil_min", secEnMin(s.awake_time), [0, 1440]);
    ajouter("sommeil_debut_min", minutesLocales(s.bedtime_start), [0, 1439]);
    ajouter("sommeil_fin_min", minutesLocales(s.bedtime_end), [0, 1439]);
    if (s.average_breath != null && Number.isFinite(Number(s.average_breath))) ajouter("resp_nuit", arrondi1(Number(s.average_breath)), [4, 40]);
    if (s.average_hrv != null && Number.isFinite(Number(s.average_hrv))) ajouter("hrv_nuit_ms", arrondi1(Number(s.average_hrv)), [1, 400]);
    if (s.lowest_heart_rate != null && Number.isFinite(Number(s.lowest_heart_rate))) ajouter("fc_repos_bpm", Math.round(Number(s.lowest_heart_rate)), [25, 130]);
    const deja = meilleures.get(date);
    if (!deja || deja.total < total) meilleures.set(date, { total, lignes });
  }
  return [...meilleures.values()].flatMap((m) => m.lignes);
}

/** La SpO₂ moyenne de la nuit de /v2/usercollection/daily_spo2 (`spo2_percentage.average`), au jour `day`. */
// deno-lint-ignore no-explicit-any
export function lignesSpo2Oura(jours: any): LigneSanteOura[] {
  const lignes: LigneSanteOura[] = [];
  for (const j of Array.isArray(jours) ? jours : []) {
    const date = String(j?.day ?? "");
    const v = Number(j?.spo2_percentage?.average);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || j?.spo2_percentage?.average == null || !Number.isFinite(v)) continue;
    const val = arrondi1(v);
    if (val >= 70 && val <= 100) lignes.push({ date, metric: "spo2_nuit", value: val, source: "oura" });
  }
  return lignes;
}
