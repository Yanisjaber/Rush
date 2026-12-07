// La mémoire du filtre par sport : la copie sur le téléphone (une clé par compte), le format en base (user_preferences.filtre_sports) et comment on les relit. Fonctions pures.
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

/**
 * Le filtre lu en base (user_preferences.filtre_sports, un tableau JSON). `null` = jamais réglé (colonne vide, ou valeur illisible) ;
 * `[]` = « Tous ». Les sports inconnus ou en double sont ignorés ; si plus rien ne reste de valable alors qu'il y avait des sports, on revient à `null`.
 */
export function filtreDepuisBase(brut: unknown, tous: readonly string[]): string[] | null {
  if (!Array.isArray(brut)) return null;
  if (brut.length === 0) return [];
  const liste = brut.filter((s, i, a): s is string => typeof s === 'string' && tous.includes(s) && a.indexOf(s) === i);
  return liste.length ? liste : null;
}
