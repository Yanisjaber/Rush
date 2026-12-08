// Ce que chaque sport sait saisir et afficher : une distance, un dénivelé, un parcours GPX. Sert aux formulaires (un vélo n'affiche pas les mêmes champs qu'un entraînement de foot)
// et à l'affichage générique des sports sans écran à eux. La structure en blocs (échauffement, intervalles…) est décidée à part par `sportAvecStructure` (vélo, course, natation).
import { sportDuType } from './catalogue-sports.ts';

/** Les sports qui n'ont pas de distance : la salle (muscu, HIIT, yoga…), Hyrox, les sports de balle et de raquette, l'escalade. */
export function aUneDistance(type: string): boolean {
  const s = sportDuType(type);
  if (!s) return true; // un sport que l'app ne connaît pas : on laisse tout saisir
  if (s.famille === 'muscu' || type === 'Hyrox') return false;
  if (s.groupe === 'Raquettes et balles' || type === 'RockClimbing') return false;
  return true;
}

/** Un dénivelé n'a de sens que pour un sport avec distance, hors natation et sports d'eau. */
export function aUnDenivele(type: string): boolean {
  const s = sportDuType(type);
  if (!aUneDistance(type)) return false;
  if (!s) return true;
  return s.famille !== 'natation' && s.groupe !== 'Eau' && s.groupe !== 'Roulettes';
}

/** Un parcours GPX n'a de sens que pour un sport avec distance (hors natation en bassin : on le laisse, l'eau libre existe). */
export const aUnParcours = aUneDistance;

/** Les chiffres qu'on peut renseigner dans l'onglet « Stats » d'une activité faite, selon le sport : la fréquence cardiaque et les calories partout, puis ce que le sport mesure vraiment. */
export type CleStat = 'fc' | 'fcMax' | 'watts' | 'wattsMax' | 'np' | 'cadence' | 'calories' | 'kj';
export function statsDuSport(type: string): CleStat[] {
  const s = sportDuType(type);
  const famille = s?.famille;
  // Vélo : tout (watts, normalisés) ; les vélos électriques n'ont pas de puissance fiable
  if (type === 'EBikeRide' || type === 'EMountainBikeRide') return ['fc', 'fcMax', 'cadence', 'calories'];
  if (famille === 'velo') return ['fc', 'fcMax', 'watts', 'wattsMax', 'np', 'cadence', 'kj', 'calories'];
  // Course à pied et trail : puissance de course (montre ou capteur) et cadence en pas
  if (type === 'Run' || type === 'TrailRun' || type === 'VirtualRun') return ['fc', 'fcMax', 'watts', 'cadence', 'calories'];
  if (famille === 'course') return ['fc', 'fcMax', 'cadence', 'calories']; // elliptique, escalier
  if (type === 'Triathlon' || type === 'Duathlon') return ['fc', 'fcMax', 'watts', 'kj', 'calories'];
  if (type === 'Rowing' || type === 'VirtualRow') return ['fc', 'fcMax', 'watts', 'cadence', 'kj', 'calories'];
  if (type === 'Canoeing' || type === 'Kayaking' || type === 'StandUpPaddling') return ['fc', 'fcMax', 'cadence', 'calories'];
  if (type === 'Hike' || type === 'Walk' || type === 'Snowshoe') return ['fc', 'fcMax', 'cadence', 'calories'];
  if (type === 'Yoga' || type === 'Pilates') return ['fc', 'calories'];
  return ['fc', 'fcMax', 'calories']; // muscu, Hyrox, sports de balle, ski, escalade…
}

/** L'unité de la cadence selon le sport : tours de pédale, pas, brassées ou coups de rame ou de pagaie par minute. */
export function uniteCadence(type: string): string {
  const famille = sportDuType(type)?.famille;
  if (famille === 'velo') return 'tr/min';
  if (type === 'Rowing' || type === 'VirtualRow' || type === 'Canoeing' || type === 'Kayaking' || type === 'StandUpPaddling') return 'coups/min';
  return 'pas/min';
}
