// Le bilan d'UN exercice dans UNE séance de musculation : volume, meilleure série, écart de charge avec la dernière fois, record battu.
// On compare à l'historique d'avant la séance (pas aux séances faites après : en rouvrant une vieille séance, un record reste un record de l'époque).
// Fonctions pures, sans réseau ni écran.
import { epley, REPS_MAX_1RM, seriesAvecCharge } from '../bilan/records-muscu.ts';
import type { SerieForce } from '../types.ts';

const iso = (s: { date: string }) => String(s.date).slice(0, 10);
const poids = (s: SerieForce) => Number(s.weight_kg) || 0;
const reps = (s: SerieForce) => Number(s.reps) || 0;
const rmDe = (s: SerieForce) => (reps(s) >= 1 && reps(s) <= REPS_MAX_1RM ? epley(poids(s), reps(s)) : 0);

export interface BilanExercice {
  /** Nombre de séries de l'exercice dans cette séance. */
  series: number;
  /** Répétitions au total. */
  reps: number;
  /** Poids × répétitions, toutes séries (kg). */
  volume: number;
  /** La charge la plus lourde de la séance pour cet exercice (kg). */
  chargeMax: number;
  /** Le meilleur 1RM estimé de la séance (kg), 0 sans charge (poids du corps). */
  rm: number;
  /** Position, dans les lignes données, de la série au meilleur 1RM estimé ; -1 sans charge. */
  indexMeilleure: number;
  /** Charge max d'aujourd'hui moins celle de la dernière séance où tu as fait l'exercice (kg) ; null sans séance avant ou sans charge. */
  ecartCharge: number | null;
  /** Le jour de cette dernière séance. */
  derniereIso: string | null;
  /** Le 1RM estimé d'aujourd'hui bat tout ce que tu avais fait avant (jamais vrai à la toute première fois). */
  record: boolean;
  /** Le record battu (1RM estimé d'avant, kg), pour l'afficher à côté. */
  ancienRm: number | null;
}

/**
 * @param lignes les séries de l'exercice dans cette séance, dans l'ordre
 * @param historique toutes les séries du carnet pour cet exercice (la séance elle-même et les séances d'après sont ignorées)
 */
export function bilanExercice(lignes: readonly SerieForce[], historique: readonly SerieForce[], cle: string, idSeance: string | null, isoSeance: string): BilanExercice {
  const rm = Math.max(0, ...lignes.map(rmDe));
  const chargeMax = Math.max(0, ...lignes.map(poids));
  const avant = seriesAvecCharge(historique).filter((s) => s.exercise_key === cle && (s.activity_id != null ? s.activity_id !== idSeance && iso(s) <= isoSeance : iso(s) < isoSeance));

  // La dernière séance d'avant : celle du jour le plus récent
  const parSeance = new Map<string, SerieForce[]>();
  for (const s of avant) {
    const k = s.activity_id ?? `jour:${iso(s)}`;
    parSeance.set(k, [...(parSeance.get(k) ?? []), s]);
  }
  let derniere: SerieForce[] | null = null;
  for (const groupe of parSeance.values()) if (!derniere || iso(groupe[0]) > iso(derniere[0])) derniere = groupe;
  const derniereMax = derniere ? Math.max(...derniere.map(poids)) : 0;

  const ancienRm = Math.max(0, ...avant.map(rmDe));
  return {
    series: lignes.length,
    reps: lignes.reduce((n, s) => n + reps(s), 0),
    volume: Math.round(lignes.reduce((n, s) => n + poids(s) * reps(s), 0)),
    chargeMax,
    rm,
    indexMeilleure: rm > 0 ? lignes.findIndex((s) => rmDe(s) === rm) : -1,
    ecartCharge: derniere && chargeMax > 0 && derniereMax > 0 ? Math.round((chargeMax - derniereMax) * 100) / 100 : null,
    derniereIso: derniere ? iso(derniere[0]) : null,
    record: ancienRm > 0 && rm > ancienRm + 1e-9,
    ancienRm: ancienRm > 0 ? ancienRm : null,
  };
}
