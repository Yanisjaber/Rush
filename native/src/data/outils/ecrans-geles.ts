// Onglets « gelés » : l'écran affiche « Disponible bientôt » à la place du vrai contenu (décision du 7 déc. 2026, pour le 2e build TestFlight).
// Le vrai écran reste intact dans son fichier : pour le rouvrir, passer l'interrupteur de l'onglet à false. Même principe que EN_REFONTE pour le site.
export const ONGLETS_GELES = { sante: true, coach: true } as const;

// La page Analyse d'une sortie (4e page) est gelée de la même façon : « Disponible bientôt » à la place du compte rendu. Pour la rouvrir : false.
export const ANALYSE_SORTIE_GELEE = true;
