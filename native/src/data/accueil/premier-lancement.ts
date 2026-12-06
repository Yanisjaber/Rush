// Les deux pas proposés à un compte neuf : choisir ses sports, récupérer ses séances.
// À l'écran « compte vide » aucune séance n'existe encore : seule l'étape des sports peut déjà être faite.

export interface PasPremierLancement {
  /** Étape 1 faite : au moins un sport coché (« Passer » enregistre une liste vide) */
  sportsFaits: boolean;
  /** Nombre d'étapes faites, de 0 à 2 */
  faits: number;
  total: 2;
}

export function pasPremierLancement(sportsChoisis: readonly string[] | null | undefined): PasPremierLancement {
  const sportsFaits = Array.isArray(sportsChoisis) && sportsChoisis.length > 0;
  return { sportsFaits, faits: sportsFaits ? 1 : 0, total: 2 };
}
