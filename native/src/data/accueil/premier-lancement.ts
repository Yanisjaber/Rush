// Les trois pas proposés à un compte neuf : choisir ses sports, récupérer ses séances, fixer un objectif.
// À l'écran « compte vide » ni séance ni objectif n'existent encore : seule l'étape des sports peut déjà être faite.

export interface PasPremierLancement {
  /** Étape 1 faite : au moins un sport coché (« Passer » enregistre une liste vide) */
  sportsFaits: boolean;
  /** Nombre d'étapes faites, de 0 à 3 */
  faits: number;
  total: 3;
}

export function pasPremierLancement(sportsChoisis: readonly string[] | null | undefined): PasPremierLancement {
  const sportsFaits = Array.isArray(sportsChoisis) && sportsChoisis.length > 0;
  return { sportsFaits, faits: sportsFaits ? 1 : 0, total: 3 };
}
