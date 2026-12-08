// Le tableau des détails d'une sortie : comment ranger les rubriques (SORTIE, EFFORT, CŒUR…) en une ou deux colonnes.
// Les rubriques gardent leur ordre et ne sont jamais coupées : on cherche la coupure qui rend les deux colonnes aussi hautes l'une que l'autre.
// Fonction pure (tests dans tests/calendrier/repartition-rubriques.test.ts).

export interface RubriqueMesuree {
  /** Nombre de lignes de la rubrique. */
  nb: number;
  /** Hauteur en plus des lignes, en « lignes » (la jauge de l'effort ressenti). */
  extra?: number;
}

/** La hauteur du titre d'une rubrique, en nombre de lignes (un titre + son espace ≈ 0,8 ligne). */
const HAUT_TITRE = 0.8;
/** En dessous de ce nombre de lignes au total, deux colonnes seraient bancales : une seule colonne, pleine largeur. */
export const MIN_LIGNES_DEUX_COLONNES = 10;

const hauteur = (r: RubriqueMesuree) => r.nb + HAUT_TITRE + (r.extra ?? 0);

/**
 * Où couper : renvoie le nombre de rubriques de la colonne de gauche (le reste va à droite), ou 0 pour une seule colonne.
 * Sous `MIN_LIGNES_DEUX_COLONNES` lignes, ou si aucune coupure ne donne deux colonnes (une seule rubrique) : une seule colonne.
 * Sinon on essaie toutes les coupures et on garde celle où l'écart de hauteur est le plus petit (à égalité, la colonne de gauche la plus fournie : on lit d'abord à gauche).
 */
export function coupureRubriques(rubriques: readonly RubriqueMesuree[]): number {
  const total = rubriques.reduce((n, r) => n + r.nb, 0);
  if (rubriques.length < 2 || total < MIN_LIGNES_DEUX_COLONNES) return 0;
  const hauteurs = rubriques.map(hauteur);
  const somme = hauteurs.reduce((a, b) => a + b, 0);
  let meilleure = 1;
  let ecartMin = Infinity;
  let gauche = 0;
  for (let k = 1; k < rubriques.length; k++) {
    gauche += hauteurs[k - 1];
    const ecart = Math.abs(gauche - (somme - gauche));
    if (ecart <= ecartMin) {
      ecartMin = ecart;
      meilleure = k;
    }
  }
  return meilleure;
}

/** Les colonnes : une seule (toutes les rubriques) ou deux (gauche, droite). */
export function repartirRubriques<T extends RubriqueMesuree>(rubriques: readonly T[]): T[][] {
  const k = coupureRubriques(rubriques);
  return k === 0 ? [[...rubriques]] : [rubriques.slice(0, k) as T[], rubriques.slice(k) as T[]];
}
