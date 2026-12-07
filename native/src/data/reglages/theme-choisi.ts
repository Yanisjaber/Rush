// Le thème choisi dans Paramètres : « sombre », « clair » ou « auto » (suit l'appareil). Fonctions pures (testées dans tests/theme-choisi.test.ts), sans écran.
export type ChoixTheme = 'sombre' | 'clair' | 'auto';

/** Ce qu'on a lu sur le téléphone : un choix valide, ou null (rien de choisi, ou une valeur inconnue). */
export function lireChoixTheme(valeur: unknown): ChoixTheme | null {
  return valeur === 'sombre' || valeur === 'clair' || valeur === 'auto' ? valeur : null;
}

/** Le nom du schéma de couleurs de React Native pour un choix ; « unspecified » = « auto » : on rend la main à l'appareil. */
export function schemaDe(choix: ChoixTheme): 'dark' | 'light' | 'unspecified' {
  if (choix === 'auto') return 'unspecified';
  return choix === 'clair' ? 'light' : 'dark';
}
