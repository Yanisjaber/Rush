import type { PointCarte } from './apercu-import';

// Les repères posés sur le tracé d'une sortie : trois repères de kilomètre (au quart, à la moitié et aux trois quarts) et des flèches de sens qui apparaissent quand on zoome.
const R = 6371000; // rayon de la Terre en mètres
const rad = (d: number) => (d * Math.PI) / 180;

/** La distance en mètres entre deux points (formule de haversine). */
export function distanceM(a: PointCarte, b: PointCarte): number {
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Le cap de a vers b, en degrés dans le sens des aiguilles d'une montre depuis le nord (0 à 360). */
export function cap(a: PointCarte, b: PointCarte): number {
  const dLon = rad(b.longitude - a.longitude);
  const y = Math.sin(dLon) * Math.cos(rad(b.latitude));
  const x = Math.cos(rad(a.latitude)) * Math.sin(rad(b.latitude)) - Math.sin(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.cos(dLon);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

/** Les distances cumulées (en mètres) à chaque point de la trace. */
export function cumuls(trace: PointCarte[]): number[] {
  const c = [0];
  for (let i = 1; i < trace.length; i++) c.push(c[i - 1] + distanceM(trace[i - 1], trace[i]));
  return c;
}

/** « 18 km », « 2,5 km » : un chiffre après la virgule sous 10 km, un entier au-delà. */
export function texteKm(metres: number): string {
  const km = metres / 1000;
  return `${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km`;
}

export interface Repere {
  point: PointCarte;
  texte: string;
}

/**
 * Trois repères de kilomètre, au quart, à la moitié et aux trois quarts de la sortie. Rien sur une trace trop courte (moins de 1 km).
 * `distanceKm` : la distance réelle de la sortie (celle du profil) ; les kilomètres écrits s'y calent, la position sur la trace reste celle de la fraction.
 */
export function reperesKm(trace: PointCarte[], distanceKm?: number | null): Repere[] {
  if (trace.length < 2) return [];
  const c = cumuls(trace);
  const total = c[c.length - 1];
  const reel = distanceKm != null && distanceKm > 0 ? distanceKm * 1000 : total;
  if (reel < 1000) return [];
  return [0.25, 0.5, 0.75].map((f) => {
    const cible = total * f;
    let i = 1;
    while (i < c.length - 1 && c[i] < cible) i++;
    return { point: trace[i], texte: texteKm(reel * f) };
  });
}

export interface Fleche {
  point: PointCarte;
  cap: number;
}

export interface Zone {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

/**
 * Les flèches de sens à montrer : une tous les `pasM` mètres le long de la trace, seulement dans la zone visible (agrandie d'une marge), au plus `max`.
 * Le cap est pris sur un petit tronçon autour du point, pour que la flèche suive la trace sans trembler.
 */
export function fleches(trace: PointCarte[], zone: Zone, pasM: number, max = 60): Fleche[] {
  if (trace.length < 3 || !(pasM > 0)) return [];
  const c = cumuls(trace);
  const margeLat = zone.latitudeDelta * 0.6;
  const margeLon = zone.longitudeDelta * 0.6;
  const visible = (p: PointCarte) => Math.abs(p.latitude - zone.latitude) <= margeLat && Math.abs(p.longitude - zone.longitude) <= margeLon;
  const sortie: Fleche[] = [];
  let prochain = pasM / 2;
  for (let i = 1; i < trace.length - 1 && sortie.length < max; i++) {
    if (c[i] < prochain) continue;
    prochain = c[i] + pasM;
    if (!visible(trace[i])) continue;
    const a = trace[Math.max(0, i - 2)];
    const b = trace[Math.min(trace.length - 1, i + 2)];
    sortie.push({ point: trace[i], cap: cap(a, b) });
  }
  return sortie;
}
