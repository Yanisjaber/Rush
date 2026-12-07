// Apple Santé : transformer ce que HealthKit renvoie (sommeil, HRV, FC de repos, poids…) en lignes de la table `health_metrics`.
// Fonctions pures, sans HealthKit ni réseau : faciles à tester. La lecture du téléphone est dans `data/acces/apple-sante.ts`.
//
// Règle de la date : une nuit appartient au jour de son RÉVEIL (une nuit du 3 au 4 est la nuit du 4).
// Chaque valeur est vérifiée avec les bornes du catalogue avant d'être gardée : une valeur absurde est ignorée, pas corrigée.

import type { Nuit } from '../types.ts';
import { valeurValide, type LigneMesure } from './sante-catalogue.ts';

/** Les valeurs de HKCategoryValueSleepAnalysis (iOS 16 et plus pour les phases). */
export const PHASE_SOMMEIL = { auLit: 0, endormiNonPrecise: 1, eveil: 2, leger: 3, profond: 4, rem: 5 } as const;

export interface EchantillonSommeil {
  /** Valeur HealthKit (voir PHASE_SOMMEIL). */
  value: number;
  startDate: Date;
  endDate: Date;
}

export interface EchantillonMesure {
  quantity: number;
  startDate: Date;
  endDate?: Date;
}

export interface NuitApple {
  /** Jour du réveil (AAAA-MM-JJ, heure locale). */
  date: string;
  debut: Date;
  fin: Date;
  /** Minutes par phase ; `total` = endormi (léger + profond + REM + non précisé), l'éveil n'est pas compté dedans. */
  total: number;
  profond: number;
  rem: number;
  leger: number;
  eveil: number;
}

const MIN = 60_000;
/** Un trou de plus de 2 h entre deux morceaux de sommeil sépare deux nuits (ou une nuit et une sieste). */
const TROU_NUIT_MS = 2 * 60 * MIN;
/** En dessous, on ne parle pas d'une nuit (une sieste) : ignorée. */
const MIN_NUIT_MIN = 180;

export const jourLocal = (d: Date): string => {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const j = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${j}`;
};

// Priorité quand plusieurs sources se recouvrent (montre + iPhone) : la phase la plus précise gagne.
const PRIORITE: Record<number, number> = { [PHASE_SOMMEIL.profond]: 5, [PHASE_SOMMEIL.rem]: 4, [PHASE_SOMMEIL.leger]: 3, [PHASE_SOMMEIL.endormiNonPrecise]: 2, [PHASE_SOMMEIL.eveil]: 1 };

/**
 * Les nuits à partir des morceaux de sommeil. Les morceaux « au lit » sont ignorés (on veut le sommeil réel). Quand deux sources se recouvrent,
 * on garde pour chaque instant la phase la plus précise : pas de double compte. Une sieste (moins de 3 h) n'est pas une nuit.
 */
export function nuitsDepuisSommeil(echantillons: readonly EchantillonSommeil[]): NuitApple[] {
  const morceaux = echantillons
    .filter((e) => e.value !== PHASE_SOMMEIL.auLit && PRIORITE[e.value] && e.endDate > e.startDate)
    .map((e) => ({ v: e.value, a: e.startDate.getTime(), b: e.endDate.getTime() }))
    .sort((x, y) => x.a - y.a);
  if (!morceaux.length) return [];

  // 1. Découper en sessions : un nouveau morceau qui commence plus de 2 h après la fin de ce qui précède ouvre une session.
  const sessions: (typeof morceaux)[] = [];
  let fin = -Infinity;
  for (const m of morceaux) {
    if (m.a - fin > TROU_NUIT_MS) sessions.push([]);
    sessions[sessions.length - 1].push(m);
    fin = Math.max(fin, m.b);
  }

  const nuits: NuitApple[] = [];
  for (const s of sessions) {
    // 2. Découpe aux bornes de tous les morceaux, puis phase gagnante de chaque tronçon.
    const bornes = [...new Set(s.flatMap((m) => [m.a, m.b]))].sort((x, y) => x - y);
    const minutes = { [PHASE_SOMMEIL.profond]: 0, [PHASE_SOMMEIL.rem]: 0, [PHASE_SOMMEIL.leger]: 0, [PHASE_SOMMEIL.endormiNonPrecise]: 0, [PHASE_SOMMEIL.eveil]: 0 } as Record<number, number>;
    for (let i = 0; i < bornes.length - 1; i++) {
      const [x, y] = [bornes[i], bornes[i + 1]];
      let gagnante = 0;
      for (const m of s) if (m.a <= x && m.b >= y && PRIORITE[m.v] > (PRIORITE[gagnante] ?? 0)) gagnante = m.v;
      if (gagnante) minutes[gagnante] += (y - x) / MIN;
    }
    const profond = minutes[PHASE_SOMMEIL.profond];
    const rem = minutes[PHASE_SOMMEIL.rem];
    const leger = minutes[PHASE_SOMMEIL.leger] + minutes[PHASE_SOMMEIL.endormiNonPrecise];
    const total = profond + rem + leger;
    if (total < MIN_NUIT_MIN) continue;
    const debut = new Date(bornes[0]);
    const finNuit = new Date(bornes[bornes.length - 1]);
    nuits.push({ date: jourLocal(finNuit), debut, fin: finNuit, total, profond, rem, leger, eveil: minutes[PHASE_SOMMEIL.eveil] });
  }
  // Deux sessions finissant le même jour : on garde la plus longue (l'autre est un réveil en pleine nuit trop espacé, ou une longue sieste).
  const parJour = new Map<string, NuitApple>();
  for (const n of nuits) {
    const deja = parJour.get(n.date);
    if (!deja || n.total > deja.total) parJour.set(n.date, n);
  }
  return [...parJour.values()].sort((x, y) => (x.date < y.date ? -1 : 1));
}

const moyenne = (xs: number[]): number | null => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const arrondi = (n: number, pas = 0.1) => Math.round(n / pas) * pas;

/** Les échantillons qui tombent dans la fenêtre d'une nuit (de l'endormissement au réveil). */
const pendant = (n: NuitApple, ech: readonly EchantillonMesure[]) => ech.filter((e) => e.startDate >= n.debut && e.startDate <= n.fin).map((e) => e.quantity);

export interface MesuresBrutes {
  sommeil?: readonly EchantillonSommeil[];
  /** HRV SDNN, en millisecondes. */
  hrv?: readonly EchantillonMesure[];
  /** FC de repos, en bpm. */
  fcRepos?: readonly EchantillonMesure[];
  /** Fréquence respiratoire, en respirations par minute. */
  respiration?: readonly EchantillonMesure[];
  /** Saturation en oxygène en FRACTION (0,97 = 97 %), comme HealthKit la donne. */
  spo2?: readonly EchantillonMesure[];
  /** Poids en kg. */
  poids?: readonly EchantillonMesure[];
  /** Masse grasse en FRACTION (0,2 = 20 %). */
  masseGrasse?: readonly EchantillonMesure[];
  /** VO2max estimée par la montre, en ml/kg/min. */
  vo2max?: readonly EchantillonMesure[];
}

/** La dernière valeur de chaque jour (poids, FC de repos, VO2max : une valeur par jour suffit). */
function derniereParJour(ech: readonly EchantillonMesure[] | undefined): Map<string, number> {
  const tries = [...(ech ?? [])].sort((x, y) => x.startDate.getTime() - y.startDate.getTime());
  const m = new Map<string, number>();
  for (const e of tries) m.set(jourLocal(e.startDate), e.quantity);
  return m;
}

/**
 * Toutes les lignes `health_metrics` à écrire, source « apple_sante ». Une mesure absente ou hors bornes n'est simplement pas écrite.
 * Le sommeil, la HRV, la respiration et la SpO₂ sont rattachés à la nuit (jour du réveil) ; le poids, la FC de repos et la VO2max à leur jour.
 */
export function lignesDepuisApple(brut: MesuresBrutes): LigneMesure[] {
  const lignes: LigneMesure[] = [];
  const ajouter = (date: string, metric: string, valeur: number | null) => {
    if (valeur == null || !Number.isFinite(valeur)) return;
    const v = valeurValide(metric, valeur);
    if (v != null) lignes.push({ date, metric, value: v, source: 'apple_sante' });
  };

  for (const n of nuitsDepuisSommeil(brut.sommeil ?? [])) {
    ajouter(n.date, 'sommeil_total_min', Math.round(n.total));
    ajouter(n.date, 'sommeil_profond_min', Math.round(n.profond));
    ajouter(n.date, 'sommeil_rem_min', Math.round(n.rem));
    ajouter(n.date, 'sommeil_leger_min', Math.round(n.leger));
    ajouter(n.date, 'sommeil_eveil_min', Math.round(n.eveil));
    ajouter(n.date, 'sommeil_debut_min', minutesDepuisMinuit(n.debut));
    ajouter(n.date, 'sommeil_fin_min', minutesDepuisMinuit(n.fin));
    const hrv = moyenne(pendant(n, brut.hrv ?? []));
    ajouter(n.date, 'hrv_nuit_ms', hrv == null ? null : arrondi(hrv));
    const resp = moyenne(pendant(n, brut.respiration ?? []));
    ajouter(n.date, 'resp_nuit', resp == null ? null : arrondi(resp));
    const spo2 = moyenne(pendant(n, brut.spo2 ?? []).map((x) => x * 100));
    ajouter(n.date, 'spo2_nuit', spo2 == null ? null : arrondi(spo2));
  }
  for (const [date, v] of derniereParJour(brut.fcRepos)) ajouter(date, 'fc_repos_bpm', Math.round(v));
  for (const [date, v] of derniereParJour(brut.poids)) ajouter(date, 'poids_kg', arrondi(v));
  for (const [date, v] of derniereParJour(brut.masseGrasse)) ajouter(date, 'masse_grasse_pct', arrondi(v * 100));
  for (const [date, v] of derniereParJour(brut.vo2max)) ajouter(date, 'vo2max_appareil', arrondi(v));
  return lignes;
}

/** Heure locale d'un instant, en minutes depuis minuit (22 h 30 = 1350). Un coucher après minuit reste dans la journée du coucher : on garde la valeur brute. */
export function minutesDepuisMinuit(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

const deuxChiffres = (n: number) => String(n).padStart(2, '0');
const heure = (min: number) => `${deuxChiffres(Math.floor(min / 60))}:${deuxChiffres(min % 60)}`;
const veille = (date: string): string => {
  const [a, m, j] = date.split('-').map(Number);
  return jourLocal(new Date(a, m - 1, j - 1));
};

/**
 * Les nuits « à la Garmin » reconstruites depuis les lignes Apple Santé de `health_metrics`, pour que l'onglet Sommeil et l'état de forme les lisent comme les autres.
 * Seules les dates qui ont un sommeil Apple comptent. La HRV d'Apple est une SDNN (les autres montres donnent une RMSSD) : les deux ne se comparent pas,
 * on ne les mélange donc pas dans une même série (voir `fusionnerNuits`).
 */
export function nuitsDepuisApple(lignes: readonly LigneMesure[]): Nuit[] {
  // Apple Santé d'abord, puis Withings, puis Whoop : une source ne vient que pour les dates où la précédente n'a pas de sommeil (jamais deux sources mélangées dans la même nuit)
  const parJour = new Map<string, Record<string, number>>();
  for (const source of ['apple_sante', 'withings', 'whoop']) {
    const dejaApple = new Set([...parJour].filter(([, m]) => m.sommeil_total_min > 0).map(([d]) => d));
    for (const l of lignes) {
      if (l.source !== source || (source !== 'apple_sante' && dejaApple.has(l.date))) continue;
      const jour = parJour.get(l.date) ?? {};
      jour[l.metric] = l.value;
      parJour.set(l.date, jour);
    }
  }
  const nuits: Nuit[] = [];
  for (const [date, m] of parJour) {
    if (!(m.sommeil_total_min > 0)) continue;
    const sec = (cle: string) => (m[cle] == null ? null : Math.round(m[cle] * 60));
    const coucher = m.sommeil_debut_min;
    const reveil = m.sommeil_fin_min;
    nuits.push({
      date,
      // Un coucher à 23 h pour un réveil à 7 h : la veille. Un coucher à 1 h pour un réveil à 8 h : le même jour.
      bedtime: coucher == null ? null : `${coucher >= (reveil ?? 1440) ? veille(date) : date} ${heure(coucher)}`,
      wake_time: reveil == null ? null : `${date} ${heure(reveil)}`,
      total_sec: sec('sommeil_total_min'),
      deep_sec: sec('sommeil_profond_min'),
      light_sec: sec('sommeil_leger_min'),
      rem_sec: sec('sommeil_rem_min'),
      awake_sec: sec('sommeil_eveil_min'),
      awake_count: null,
      restless_count: null,
      avg_stress: null,
      avg_heart_rate: null,
      resting_heart_rate: m.fc_repos_bpm ?? null,
      body_battery_change: null,
      hrv_avg: m.hrv_nuit_ms ?? null,
      hrv_status: null,
      resp_avg: m.resp_nuit ?? null,
      resp_min: null,
      resp_max: null,
      spo2_avg: m.spo2_nuit ?? null,
      score: null,
      score_qualifier: null,
      segments: null,
    });
  }
  return nuits.sort((x, y) => (x.date < y.date ? 1 : -1));
}

/**
 * Les nuits à afficher : celles de Garmin, plus celles d'Apple pour les dates où Garmin n'a rien. Si le compte a des nuits Garmin avec une HRV,
 * on ne prend d'Apple que le sommeil (pas sa HRV SDNN) pour ne pas fausser la référence de HRV. Plus récent d'abord.
 */
export function fusionnerNuits(garmin: readonly Nuit[], apple: readonly Nuit[]): Nuit[] {
  const dates = new Set(garmin.map((n) => n.date));
  const hrvGarmin = garmin.some((n) => n.hrv_avg != null);
  const ajoutees = apple.filter((n) => !dates.has(n.date)).map((n) => (hrvGarmin ? { ...n, hrv_avg: null } : n));
  return [...garmin, ...ajoutees].sort((x, y) => (x.date < y.date ? 1 : -1));
}
