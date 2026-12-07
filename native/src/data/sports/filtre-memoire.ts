// La mémoire du filtre par sport : ce qu'on écrit sur le téléphone (une clé par compte) et comment on le relit. Fonctions pures.
export const cleFiltreMemoire = (userId: string) => `rush-filtre-sports-${userId}`;

/** La sélection à écrire : les sports cochés séparés par des virgules ; vide = « Tous les sports ». */
export function ecrireFiltre(selection: readonly string[]): string {
  return selection.join(',');
}

/**
 * La sélection relue. `null` = rien d'enregistré (on part des sports choisis). Une chaîne vide = « Tous ».
 * Les sports inconnus (ancienne version) sont ignorés ; si plus rien ne reste de valable, on revient à `null`.
 */
export function lireFiltre(brut: string | null | undefined, tous: readonly string[]): string[] | null {
  if (brut === null || brut === undefined) return null;
  if (brut === '') return [];
  const liste = brut.split(',').filter((s, i, a) => tous.includes(s) && a.indexOf(s) === i);
  return liste.length ? liste : null;
}
