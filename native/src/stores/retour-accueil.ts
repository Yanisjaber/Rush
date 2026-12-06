// Une page des Paramètres a-t-elle été ouverte depuis l'Accueil ? Si oui, « Enregistrer » ramène directement à l'Accueil.
// (Doublon volontaire du paramètre de route `depuis=accueil` : celui-ci ne dépend pas de la façon dont la route est reconstruite.)
// Remis à zéro quand on ouvre la liste des Paramètres normalement.
let depuisAccueil = false;

export const marquerOuvertDepuisAccueil = (v: boolean): void => {
  depuisAccueil = v;
};
export const ouvertDepuisAccueil = (): boolean => depuisAccueil;
