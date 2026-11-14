// Ce que chaque sport sait saisir et afficher : une distance, un dénivelé, un parcours GPX. Sert aux formulaires (un vélo n'affiche pas les mêmes champs qu'un entraînement de foot)
// et à l'affichage générique des sports sans écran à eux. La structure en blocs (échauffement, intervalles…) est décidée à part par `sportAvecStructure` (vélo, course, natation).
import { sportDuType } from './catalogue-sports.ts';

/** Les sports qui n'ont pas de distance : la salle (muscu, HIIT, yoga…), Hyrox, les sports de balle et de raquette, l'escalade. */
export function aUneDistance(type: string): boolean {
  const s = sportDuType(type);
  if (!s) return true; // un sport que l'app ne connaît pas : on laisse tout saisir
  if (s.famille === 'muscu' || s.famille === 'hyrox') return false;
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
