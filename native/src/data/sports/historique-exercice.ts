// L'historique d'UN exercice, séance après séance (pour la page détail de l'exercice) : les séries, le meilleur 1RM estimé, la charge max, le volume,
// l'écart de charge avec la séance d'avant et les séances où le 1RM bat tout ce qui précédait (les records). Fonctions pures, sans réseau ni écran.
import { epley, REPS_MAX_1RM, seriesAvecCharge } from '../bilan/records-muscu.ts';
import type { SerieForce } from '../types.ts';

const iso = (s: { date: string }) => String(s.date).slice(0, 10);

export interface SeanceExercice {
  /** La séance à ouvrir ; null pour des séries notées sans séance. */
  id: string | null;
  iso: string;
  /** Les séries dans l'ordre : répétitions et charge (kg). */
  series: { reps: number; poids: number }[];
  /** Le meilleur 1RM estimé de la séance (kg) ; 0 si toutes les séries dépassent 12 répétitions. */
  rm: number;
  chargeMax: number;
  /** Poids × répétitions, toutes séries (kg). */
  volume: number;
  /** Le 1RM bat tout ce qui précédait (jamais vrai à la première séance). */
  record: boolean;
  /** Charge max moins celle de la séance d'avant (kg) ; null à la première séance. */
  ecart: number | null;
}

/** Les séances où tu as fait l'exercice avec une charge, de la plus ancienne à la plus récente. */
export function seancesExercice(series: readonly SerieForce[], cle: string): SeanceExercice[] {
  const par = new Map<string, SerieForce[]>();
  for (const s of seriesAvecCharge(series)) {
    if (s.exercise_key !== cle) continue;
    const k = s.activity_id ?? `jour:${iso(s)}`;
    par.set(k, [...(par.get(k) ?? []), s]);
  }
  const groupes = [...par.entries()]
    .map(([k, lignes]) => ({ k, lignes: [...lignes].sort((a, b) => (Number(a.set_no) || 0) - (Number(b.set_no) || 0)) }))
    .sort((a, b) => (iso(a.lignes[0]) < iso(b.lignes[0]) ? -1 : iso(a.lignes[0]) > iso(b.lignes[0]) ? 1 : 0));

  let meilleurRm = 0;
  let chargeAvant: number | null = null;
  return groupes.map(({ lignes }) => {
    const rm = Math.max(0, ...lignes.map((s) => (Number(s.reps) <= REPS_MAX_1RM ? epley(Number(s.weight_kg), Number(s.reps)) : 0)));
    const chargeMax = Math.max(...lignes.map((s) => Number(s.weight_kg)));
    const seance: SeanceExercice = {
      id: lignes[0].activity_id,
      iso: iso(lignes[0]),
      series: lignes.map((s) => ({ reps: Number(s.reps), poids: Number(s.weight_kg) })),
      rm,
      chargeMax,
      volume: Math.round(lignes.reduce((n, s) => n + Number(s.weight_kg) * Number(s.reps), 0)),
      record: meilleurRm > 0 && rm > meilleurRm + 1e-9,
      ecart: chargeAvant == null ? null : Math.round((chargeMax - chargeAvant) * 100) / 100,
    };
    meilleurRm = Math.max(meilleurRm, rm);
    chargeAvant = chargeMax;
    return seance;
  });
}
