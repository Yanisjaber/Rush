// Les muscles travaillés pendant UNE séance de musculation, pour le mannequin de l'écran de la séance.
// Même répartition que le corps de l'Accueil (principal : 1, secondaire : 0,5 série par muscle), mais l'échelle change :
// ici on ne compare pas à une zone visée par semaine, on compare les muscles entre eux. Le plus sollicité de la séance
// est teinté à fond (130), les autres à proportion. Un muscle jamais touché n'est pas dans le résultat (il reste gris).
import { groupeValide } from './exercices.ts';
import { MUSCLES } from './muscles.ts';
import { muscleParMuscle, type ResumeMuscle } from './muscu.ts';
import type { SerieForce } from '../types.ts';

const PLEIN = 130; // la teinte maximale du dessin (voir SilhouetteCorps)

export function musclesDeLaSeance(series: SerieForce[]): Record<string, ResumeMuscle> {
  const valides = series.filter((s) => Number(s.reps) > 0 && groupeValide(s.muscle_group));
  if (!valides.length) return {};
  const muscleDe = muscleParMuscle(valides, 1);
  const tous = Object.keys(MUSCLES).map(muscleDe).filter((m) => m.series > 0);
  const plus = Math.max(...tous.map((m) => m.series), 0);
  if (plus <= 0) return {};
  const echelle = (series: number) => Math.round((series / plus) * PLEIN);
  return Object.fromEntries(tous.map((m) => [m.slug, { ...m, pct: echelle(m.series), portions: m.portions.map((p) => ({ ...p, pct: echelle(p.series) })) }]));
}

export interface InfoPastille {
  nom: string;
  /** L'effort sur ce muscle : le plus travaillé de la séance vaut 100 %, les autres à proportion (comme la teinte du dessin). */
  pourcent: number;
  /** Les séries qui ont travaillé ce muscle (une série à muscle secondaire compte 0,5). */
  series: number;
}

/** Ce que dit la pastille quand on touche un muscle ; null si le muscle n'a pas été travaillé. */
export function infoPastille(muscles: Record<string, ResumeMuscle>, slug: string): InfoPastille | null {
  const m = muscles[slug];
  return m ? { nom: m.nom, pourcent: Math.round((m.pct / PLEIN) * 100), series: Math.round(m.series * 10) / 10 } : null;
}
