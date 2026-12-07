// L'anneau du filtre par sport : un cercle coupé en parts égales, une par sport actif, séparées par un petit vide.
export interface PartAnneau {
  /** Angle de départ en degrés (0 = à droite, le sens des aiguilles d'une montre) */
  depart: number;
  /** Longueur de la part en degrés */
  longueur: number;
}

/** `n` parts qui commencent en haut (-90°). Une seule part : le cercle entier, sans vide. */
export function partsAnneau(n: number, vide = 8): PartAnneau[] {
  if (!Number.isFinite(n) || n < 1) return [];
  const entiers = Math.floor(n);
  if (entiers === 1) return [{ depart: -90, longueur: 360 }];
  const part = 360 / entiers;
  return Array.from({ length: entiers }, (_, i) => ({ depart: -90 + i * part + vide / 2, longueur: part - vide }));
}
