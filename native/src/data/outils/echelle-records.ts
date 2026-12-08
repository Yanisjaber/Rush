// L'axe vertical de la courbe « Records de la sortie » : recadré sur les valeurs montrées (la sortie et ton record sur les mêmes durées), au lieu de partir de zéro jusqu'au record sur 1 s.
const PAS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];

/** Les bornes (min, max) et les repères ronds d'un axe qui encadre `valeurs` : au plus 4 intervalles, bornes sur des multiples du pas. Null sans valeur. */
export function echelleRecadree(valeurs: number[]): { min: number; max: number; reperes: number[] } | null {
  const v = valeurs.filter((x) => Number.isFinite(x));
  if (!v.length) return null;
  const bas = Math.min(...v);
  const haut = Math.max(...v);
  const etendue = Math.max(haut - bas, haut * 0.1, 1);
  const pas = PAS.find((p) => etendue / p <= 4) ?? PAS[PAS.length - 1];
  const min = Math.max(0, Math.floor((bas - etendue * 0.12) / pas) * pas);
  const max = Math.ceil((haut + etendue * 0.08) / pas) * pas;
  const reperes: number[] = [];
  for (let r = min + pas; r <= max + 1e-9; r += pas) reperes.push(r);
  return { min, max, reperes };
}
