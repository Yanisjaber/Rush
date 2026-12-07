// Whoop : transformation des réponses de l'API v2 en lignes `health_metrics` (source « whoop »). Fonctions pures, testées depuis native/tests/sante/whoop.test.ts.
// Les jetons ne sont jamais ici : ils vivent dans Vault (voir jetons.ts).

export interface LigneSanteWhoop {
  date: string;
  metric: string;
  value: number;
  source: "whoop";
}

/** Décalage « -05:00 » / « +01:00 » en minutes (0 si absent ou mal formé). */
export function decalageMinutes(tz: unknown): number {
  const m = /^([+-])(\d{2}):?(\d{2})$/.exec(String(tz ?? ""));
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]));
}

/** L'heure locale d'un instant ISO, d'après le décalage de l'enregistrement : { jour: AAAA-MM-JJ, minutes depuis minuit }. */
export function heureLocale(iso: unknown, tz: unknown): { jour: string; minutes: number } | null {
  const t = Date.parse(String(iso ?? ""));
  if (!Number.isFinite(t)) return null;
  const local = new Date(t + decalageMinutes(tz) * 60_000);
  return { jour: local.toISOString().slice(0, 10), minutes: local.getUTCHours() * 60 + local.getUTCMinutes() };
}

const minutes = (ms: unknown): number | null => (ms == null || !Number.isFinite(Number(ms)) ? null : Math.round(Number(ms) / 60_000));
const arrondi1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Les nuits (hors siestes, seulement les nuits notées SCORED) → lignes de sommeil, rattachées au jour du réveil.
 * Deux nuits le même jour : la plus longue. Le résultat dit aussi quelle nuit (id) correspond à quel jour, pour y rattacher la récupération.
 */
// deno-lint-ignore no-explicit-any
export function lignesSommeilWhoop(nuits: any): { lignes: LigneSanteWhoop[]; jourParNuit: Map<string, string> } {
  const meilleures = new Map<string, { total: number; id: string; lignes: LigneSanteWhoop[] }>();
  for (const s of Array.isArray(nuits) ? nuits : []) {
    if (!s || s.nap === true || s.score_state !== "SCORED" || !s.score) continue;
    const fin = heureLocale(s.end, s.timezone_offset);
    if (!fin) continue;
    const debut = heureLocale(s.start, s.timezone_offset);
    const st = s.score.stage_summary ?? {};
    const profond = minutes(st.total_slow_wave_sleep_time_milli);
    const leger = minutes(st.total_light_sleep_time_milli);
    const rem = minutes(st.total_rem_sleep_time_milli);
    const eveil = minutes(st.total_awake_time_milli);
    if (profond == null && leger == null && rem == null) continue;
    const total = (profond ?? 0) + (leger ?? 0) + (rem ?? 0);
    const lignes: LigneSanteWhoop[] = [];
    const ajouter = (metric: string, v: number | null, borne: [number, number]) => {
      if (v != null && Number.isFinite(v) && v >= borne[0] && v <= borne[1]) lignes.push({ date: fin.jour, metric, value: v, source: "whoop" });
    };
    ajouter("sommeil_total_min", total, [1, 1440]);
    ajouter("sommeil_profond_min", profond, [0, 1440]);
    ajouter("sommeil_leger_min", leger, [0, 1440]);
    ajouter("sommeil_rem_min", rem, [0, 1440]);
    ajouter("sommeil_eveil_min", eveil, [0, 1440]);
    if (debut) ajouter("sommeil_debut_min", debut.minutes, [0, 1439]);
    ajouter("sommeil_fin_min", fin.minutes, [0, 1439]);
    const resp = Number(s.score.respiratory_rate);
    if (s.score.respiratory_rate != null && Number.isFinite(resp)) ajouter("resp_nuit", arrondi1(resp), [4, 40]);
    const id = String(s.id ?? "");
    const deja = meilleures.get(fin.jour);
    if (!deja || deja.total < total) meilleures.set(fin.jour, { total, id, lignes });
  }
  const jourParNuit = new Map<string, string>();
  const lignes: LigneSanteWhoop[] = [];
  for (const [jour, m] of meilleures) {
    lignes.push(...m.lignes);
    if (m.id) jourParNuit.set(m.id, jour);
  }
  return { lignes, jourParNuit };
}

/**
 * La récupération (HRV RMSSD, FC de repos, SpO₂) → lignes rattachées au jour de la nuit liée (`sleep_id`). Une récupération dont la nuit
 * n'est pas connue, ou non notée, est ignorée. La HRV de Whoop est une RMSSD en millisecondes.
 */
// deno-lint-ignore no-explicit-any
export function lignesRecuperationWhoop(recuperations: any, jourParNuit: ReadonlyMap<string, string>): LigneSanteWhoop[] {
  const lignes: LigneSanteWhoop[] = [];
  for (const r of Array.isArray(recuperations) ? recuperations : []) {
    if (!r || r.score_state !== "SCORED" || !r.score) continue;
    const date = jourParNuit.get(String(r.sleep_id ?? ""));
    if (!date) continue;
    const ajouter = (metric: string, v: unknown, borne: [number, number], arrondir: (n: number) => number) => {
      const n = Number(v);
      if (v == null || !Number.isFinite(n)) return;
      const val = arrondir(n);
      if (val >= borne[0] && val <= borne[1]) lignes.push({ date, metric, value: val, source: "whoop" });
    };
    ajouter("hrv_nuit_ms", r.score.hrv_rmssd_milli, [1, 400], arrondi1);
    ajouter("fc_repos_bpm", r.score.resting_heart_rate, [25, 130], Math.round);
    ajouter("spo2_nuit", r.score.spo2_percentage, [70, 100], arrondi1);
  }
  return lignes;
}
