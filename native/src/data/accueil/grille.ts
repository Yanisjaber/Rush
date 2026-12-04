import type { Taille } from '../types.ts';

/**
 * Parmi les tailles des widgets dans l'ordre, lesquels sont des S « seuls » ? Les S voisins se rangent deux par deux ;
 * dans une suite de S de longueur impaire, le dernier reste seul sur sa ligne (l'accueil le centre).
 * `coupures[i]` : l'élément i ouvre une nouvelle section (un titre coupe la ligne) : une suite de S ne le traverse pas.
 */
export function solitaires(tailles: readonly Taille[], coupures?: readonly boolean[]): boolean[] {
  const seul = tailles.map(() => false);
  let suite = 0;
  tailles.forEach((t, i) => {
    if (coupures?.[i]) suite = 0;
    suite = t === 's' ? suite + 1 : 0;
    // Fin de la suite de S (le suivant n'en est pas un, ou ouvre une autre section) et nombre impair : celui-ci est seul
    const fin = tailles[i + 1] !== 's' || !!coupures?.[i + 1];
    if (t === 's' && fin && suite % 2 === 1) seul[i] = true;
  });
  return seul;
}

/** Un élément de la grille tel qu'il a été mesuré : sa taille de widget, sa largeur et sa hauteur (marges comprises). */
export interface CaseGrille {
  taille: Taille;
  w: number;
  h: number;
  /** Premier élément d'une nouvelle section : il commence toujours une nouvelle ligne. */
  coupure?: boolean;
}

/**
 * Où chaque élément se range, dans l'ordre donné, dans une grille de `largeur` points : les mêmes règles que l'accueil
 * (les S par deux, les autres sur toute la ligne, un S seul centré). Sert à montrer, pendant un glissement, la place
 * que prendra chaque widget une fois lâché. Renvoie le coin haut gauche de chaque élément.
 */
export function placerGrille(cases: readonly CaseGrille[], largeur: number): { x: number; y: number }[] {
  const seuls = solitaires(
    cases.map((c) => c.taille),
    cases.map((c) => !!c.coupure),
  );
  const positions: { x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  let hauteurLigne = 0;
  cases.forEach((c, i) => {
    const pleine = c.taille !== 's';
    // Passage à la ligne : un élément pleine largeur, le début d'une section, ou un S qui ne tient plus à côté du précédent
    if (x > 0 && (pleine || c.coupure || x + c.w > largeur + 0.5)) {
      y += hauteurLigne;
      x = 0;
      hauteurLigne = 0;
    }
    positions.push({ x: !pleine && seuls[i] ? largeur / 4 : x, y });
    if (pleine) {
      y += c.h;
    } else {
      x += c.w;
      hauteurLigne = Math.max(hauteurLigne, c.h);
    }
  });
  return positions;
}
