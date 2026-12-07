// Règles de la sélection de sports (le menu du haut). Pures : le choix lui-même vit dans stores/menu.ts.
// Le filtre qui en découle (« tout », « course », « course+velo ») est calculé par data/sports/filtre.ts.

/** Coche ou décoche un sport dans la sélection (l'ordre de la sélection n'a pas d'importance : le filtre suit l'ordre de la barre). */
export function basculerSport(selection: readonly string[], famille: string): string[] {
  return selection.includes(famille) ? selection.filter((f) => f !== famille) : [...selection, famille];
}

/**
 * Le coach envoie sur un sport : on l'AJOUTE au filtre sans retirer les autres (vélo coché + le coach parle de course → vélo et course).
 * Déjà dans le filtre, ou sur « Tous » (liste vide, qui le montre déjà) : rien ne change.
 */
export function ajouterAuFiltre(selection: readonly string[], famille: string): string[] {
  if (selection.length === 0 || selection.includes(famille)) return [...selection];
  return [...selection, famille];
}
