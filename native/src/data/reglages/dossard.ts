// Le numéro de dossard d'un compte (attribué à la création, jamais modifié) : règles pures, sans réseau.

/** Le numéro tel qu'on l'affiche : quatre chiffres (« 0005 »). null si le compte n'a pas de numéro lisible. */
export function formaterDossard(numero: unknown): string | null {
  return typeof numero === 'number' && Number.isInteger(numero) && numero > 0 ? String(numero).padStart(4, '0') : null;
}
