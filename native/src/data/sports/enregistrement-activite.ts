// L'enregistreur d'une activité (course, vélo, ski, autres) : chrono, GPS du téléphone et ceinture cardio Bluetooth.
// Ici seulement les calculs, en fonctions pures (sans GPS, sans Bluetooth, sans écran) : distance, allure, dénivelé, lecture d'une mesure de ceinture,
// résumé de la sortie et ligne écrite en base. Le GPS et le Bluetooth eux-mêmes sont dans src/services/.
import { estimerTss, type LigneSortie } from '../calendrier/ajouts.ts';
import { donneesAEcrire, type ActiviteImportee, type FluxImporte } from '../calendrier/import-activite.ts';
import { isoLocal } from './seance-directe.ts';

/** Un point GPS gardé : `t` en secondes depuis le début de l'activité (pauses comprises), position, altitude et précision (en mètres) si le téléphone les donne. */
export interface PointGps {
  t: number;
  lat: number;
  lon: number;
  alt: number | null;
  precision: number | null;
}

/** Une mesure de la ceinture : battements par minute, `t` en secondes depuis le début. */
export interface MesureFc {
  t: number;
  bpm: number;
}

/** Une mesure de puissance (watts) ou de cadence (tours de pédale ou pas par minute) : `t` en secondes depuis le début. */
export interface MesureValeur {
  t: number;
  v: number;
}

/** Les sports qui enregistrent un parcours par défaut. « Autres » : chrono seul (le GPS reste activable). */
export const SPORTS_GPS = ['Run', 'Ride', 'NordicSki'] as const;
export const avecGpsParDefaut = (type: string): boolean => (SPORTS_GPS as readonly string[]).includes(type);

/** Le vélo se lit en km/h ; la course, le ski et le reste en min/km. */
export const vitesseEnKmh = (type: string): boolean => type === 'Ride';

const RAYON_TERRE = 6371008.8; // mètres

/** Distance à vol d'oiseau entre deux positions (haversine), en mètres. */
export function distanceM(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * RAYON_TERRE * Math.asin(Math.min(1, Math.sqrt(h)));
}

const PRECISION_MAX = 35; // au-delà, la position est trop floue (tunnel, immeubles) : on l'ignore
const VITESSE_MAX = 40; // m/s (144 km/h) : un saut plus rapide est une erreur de GPS, pas un déplacement

/** Un nouveau point GPS vaut-il d'être gardé ? Refus si la position est floue, hors du globe, ou si elle « saute » trop vite depuis le dernier point. */
export function pointAcceptable(dernier: PointGps | null, nouveau: PointGps): boolean {
  if (!Number.isFinite(nouveau.lat) || !Number.isFinite(nouveau.lon) || Math.abs(nouveau.lat) > 90 || Math.abs(nouveau.lon) > 180) return false;
  if (nouveau.precision != null && nouveau.precision > PRECISION_MAX) return false;
  if (!dernier) return true;
  const dt = nouveau.t - dernier.t;
  if (dt <= 0) return false;
  return distanceM(dernier, nouveau) / dt <= VITESSE_MAX;
}

/** Longueur du parcours en mètres : la somme des petits segments entre points gardés. */
export function distanceTotaleM(points: PointGps[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distanceM(points[i - 1], points[i]);
  return total;
}

const SEUIL_DENIVELE = 3; // mètres : une variation plus petite est du bruit d'altimètre, pas une montée

/** Dénivelé positif cumulé (en mètres) : on ne compte une montée qu'une fois qu'elle dépasse le seuil, pour ne pas additionner le bruit. */
export function denivelePositif(altitudes: (number | null)[]): number {
  let ref: number | null = null;
  let total = 0;
  for (const a of altitudes) {
    if (a == null || !Number.isFinite(a)) continue;
    if (ref == null) {
      ref = a;
      continue;
    }
    if (a - ref >= SEUIL_DENIVELE) {
      total += a - ref;
      ref = a;
    } else if (ref - a >= SEUIL_DENIVELE) ref = a;
  }
  return Math.round(total);
}

/** Allure en secondes par kilomètre (null sans distance utile). */
export const allureSParKm = (distanceMetres: number, dureeS: number): number | null => (distanceMetres >= 10 && dureeS > 0 ? (dureeS / distanceMetres) * 1000 : null);

/** Vitesse en km/h (null sans durée). */
export const vitesseKmh = (distanceMetres: number, dureeS: number): number | null => (dureeS > 0 && distanceMetres > 0 ? (distanceMetres / dureeS) * 3.6 : null);

/** « 5:02 » pour une allure en secondes par km ; « – » si elle est inconnue ou absurde (plus de 30 min/km : on est à l'arrêt). */
export function allureTexte(sParKm: number | null): string {
  if (sParKm == null || !Number.isFinite(sParKm) || sParKm > 1800) return '–';
  const s = Math.round(sParKm);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Un nombre à la française, avec une virgule (« 6,42 »). */
export const virgule = (n: number, decimales = 1): string => n.toFixed(decimales).replace('.', ',');

/** Distance affichée en kilomètres, avec deux décimales (« 6,42 »). */
export const distanceTexte = (metres: number): string => virgule(metres / 1000, 2);

/**
 * Lit une mesure du service « Heart Rate » du Bluetooth (caractéristique 0x2A37) : le premier octet donne le format, le bit 0 dit si la valeur tient sur 1 ou 2 octets.
 * Renvoie null si la trame est trop courte ou si le chiffre n'a pas de sens (ceinture mal posée : 0).
 */
export function lireMesureFc(octets: Uint8Array): number | null {
  if (octets.length < 2) return null;
  const sur16 = (octets[0] & 1) === 1;
  if (sur16 && octets.length < 3) return null;
  const bpm = sur16 ? octets[1] | (octets[2] << 8) : octets[1];
  return bpm >= 30 && bpm <= 250 ? bpm : null;
}

const u16 = (o: Uint8Array, i: number): number => o[i] | (o[i + 1] << 8);
const u32 = (o: Uint8Array, i: number): number => (o[i] | (o[i + 1] << 8) | (o[i + 2] << 16) | (o[i + 3] << 24)) >>> 0;

/** Les tours de manivelle d'une mesure : le cumul de tours et l'instant du dernier tour (en 1/1024 s), à comparer d'une mesure à la suivante. */
export interface Manivelle {
  tours: number;
  instant: number;
}

/** Une mesure du service « Cycling Power » (0x1818, caractéristique 0x2A63) : la puissance instantanée en watts, et les tours de manivelle quand le capteur les donne. */
export function lireMesurePuissance(octets: Uint8Array): { watts: number; manivelle: Manivelle | null } | null {
  if (octets.length < 4) return null;
  const flags = u16(octets, 0);
  let w = u16(octets, 2);
  if (w > 32767) w -= 65536; // valeur signée
  if (w < 0 || w > 3000) return null;
  let i = 4;
  if (flags & 0x01) i += 1; // équilibre gauche/droite
  if (flags & 0x04) i += 2; // couple cumulé
  if (flags & 0x10) i += 6; // tours de roue
  const manivelle = flags & 0x20 && octets.length >= i + 4 ? { tours: u16(octets, i), instant: u16(octets, i + 2) } : null;
  return { watts: w, manivelle };
}

/** Une mesure « Cycling Speed and Cadence » (0x1816, caractéristique 0x2A5B) : les tours de manivelle, s'il y en a (un capteur de vitesse seul n'en a pas). */
export function lireMesureCsc(octets: Uint8Array): { manivelle: Manivelle | null } | null {
  if (octets.length < 1) return null;
  const flags = octets[0];
  let i = 1;
  if (flags & 0x01) i += 6; // tours de roue (4 octets) + instant (2 octets)
  if (flags & 0x02) return octets.length >= i + 4 ? { manivelle: { tours: u16(octets, i), instant: u16(octets, i + 2) } } : null;
  return { manivelle: null };
}

/** La cadence en tours par minute entre deux mesures de manivelle (les compteurs repartent de zéro à 65 536) ; null si rien n'a bougé ou si c'est absurde (> 250). */
export function cadenceManivelle(avant: Manivelle, apres: Manivelle): number | null {
  const tours = (apres.tours - avant.tours + 65536) % 65536;
  const dt = ((apres.instant - avant.instant + 65536) % 65536) / 1024; // secondes
  if (dt <= 0 || tours === 0) return null;
  const rpm = (tours / dt) * 60;
  return rpm > 0 && rpm <= 250 ? Math.round(rpm) : null;
}

/** Une mesure « Running Speed and Cadence » (0x1814, caractéristique 0x2A53), d'un capteur de pied : la cadence en pas par minute. */
export function lireMesureCourse(octets: Uint8Array): number | null {
  if (octets.length < 4) return null;
  const pas = octets[3];
  return pas > 0 && pas <= 255 ? pas : null;
}

/** Du texte base64 (ce que donne la librairie Bluetooth) aux octets. */
export function octetsDepuisBase64(texte: string): Uint8Array {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const propre = texte.replace(/=+$/, '');
  const sortie: number[] = [];
  let tampon = 0;
  let bits = 0;
  for (const c of propre) {
    const v = A.indexOf(c);
    if (v < 0) continue;
    tampon = (tampon << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      sortie.push((tampon >> bits) & 255);
    }
  }
  return Uint8Array.from(sortie);
}

/** Les 5 zones de FC : de la plus calme (Z1) à la plus dure (Z5), en pourcentage de la FC max. */
const LIMITES_ZONES = [0.6, 0.7, 0.8, 0.9]; // sous 60 % = Z1, 60-70 = Z2, 70-80 = Z3, 80-90 = Z4, au-dessus = Z5
export const NOMS_ZONES = ['Récupération', 'Endurance', 'Tempo', 'Seuil', 'Maximum'] as const;

/** La zone (1 à 5) d'une FC, d'après la FC max de la personne (par défaut 190 si on ne la connaît pas). */
export function zoneFc(bpm: number, fcMax = 190): number {
  const part = bpm / (fcMax > 100 ? fcMax : 190);
  const i = LIMITES_ZONES.findIndex((l) => part < l);
  return i < 0 ? 5 : i + 1;
}

/** Ce que l'écran montre en direct : tout est calculé à partir des points et des mesures, dans l'ordre. */
export interface ResumeDirect {
  distanceM: number;
  denivele: number;
  wattsMoyenne: number | null;
  wattsMax: number | null;
  cadenceMoyenne: number | null;
  fcActuelle: number | null;
  fcMoyenne: number | null;
  fcMax: number | null;
}

const moyenne = (l: number[]): number | null => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null);

export function resumeDirect(points: PointGps[], mesures: MesureFc[], watts: MesureValeur[] = [], cadences: MesureValeur[] = []): ResumeDirect {
  const bpm = mesures.map((m) => m.bpm);
  return {
    distanceM: distanceTotaleM(points),
    denivele: denivelePositif(points.map((p) => p.alt)),
    wattsMoyenne: moyenne(watts.map((m) => m.v)),
    wattsMax: watts.length ? Math.max(...watts.map((m) => m.v)) : null,
    cadenceMoyenne: moyenne(cadences.filter((m) => m.v > 0).map((m) => m.v)),
    fcActuelle: bpm.length ? bpm[bpm.length - 1] : null,
    fcMoyenne: bpm.length ? Math.round(bpm.reduce((a, b) => a + b, 0) / bpm.length) : null,
    fcMax: bpm.length ? Math.max(...bpm) : null,
  };
}

/** Un point toutes les `pas` secondes au plus : une longue sortie reste légère à écrire (3 600 points pour une heure à 1 point/s). */
function allegerPoints<T extends { t: number }>(liste: T[], pas: number): T[] {
  const sortie: T[] = [];
  let dernierT = -Infinity;
  for (const p of liste) {
    if (p.t - dernierT >= pas) {
      sortie.push(p);
      dernierT = p.t;
    }
  }
  return sortie;
}

/** La valeur de capteur la plus proche d'un instant (null s'il n'y en a pas à moins de 10 secondes). */
function valeurProche(mesures: { t: number; v: number }[], t: number): number | null {
  let meilleure: { t: number; v: number } | null = null;
  for (const m of mesures) if (!meilleure || Math.abs(m.t - t) < Math.abs(meilleure.t - t)) meilleure = m;
  return meilleure && Math.abs(meilleure.t - t) <= 10 ? meilleure.v : null;
}

/** Les capteurs reliés pendant l'activité : ceinture cardio, puissance, cadence. */
export interface Capteurs {
  mesures: MesureFc[];
  watts?: MesureValeur[];
  cadences?: MesureValeur[];
}

/** Les flux de l'activité au format de Strava (position, altitude, distance, vitesse, FC, puissance, cadence), un point toutes les secondes au plus. */
export function fluxEnregistres(points: PointGps[], capteurs: Capteurs | MesureFc[]): FluxImporte[] {
  const c: Capteurs = Array.isArray(capteurs) ? { mesures: capteurs } : capteurs;
  const fc = c.mesures.map((m) => ({ t: m.t, v: m.bpm }));
  const watts = c.watts ?? [];
  const cadences = c.cadences ?? [];
  const gardes = allegerPoints(points, 1);
  const flux: FluxImporte[] = [];
  let temps: number[];
  if (gardes.length >= 2) {
    const dist: number[] = [0];
    const vitesse: (number | null)[] = [0];
    for (let i = 1; i < gardes.length; i++) {
      const d = distanceM(gardes[i - 1], gardes[i]);
      dist.push(dist[i - 1] + d);
      vitesse.push(d / Math.max(1, gardes[i].t - gardes[i - 1].t));
    }
    temps = gardes.map((p) => p.t);
    flux.push({ type: 'time', data: gardes.map((p) => Math.round(p.t)) });
    flux.push({ type: 'latlng', data: gardes.map((p) => [Math.round(p.lat * 1e6) / 1e6, Math.round(p.lon * 1e6) / 1e6] as [number, number]) });
    flux.push({ type: 'distance', data: dist.map((d) => Math.round(d * 10) / 10) });
    flux.push({ type: 'velocity_smooth', data: vitesse.map((v) => (v == null ? null : Math.round(v * 100) / 100)) });
    if (gardes.some((p) => p.alt != null)) flux.push({ type: 'altitude', data: gardes.map((p) => (p.alt == null ? null : Math.round(p.alt * 10) / 10)) });
  } else if (fc.length || watts.length || cadences.length) {
    // Sans GPS : la ligne de temps est celle des capteurs (une seconde au plus entre deux points)
    temps = allegerPoints([...fc, ...watts, ...cadences].map((m) => ({ t: m.t })).sort((a, b) => a.t - b.t), 1).map((m) => m.t);
    flux.push({ type: 'time', data: temps.map((t) => Math.round(t)) });
  } else return flux;
  if (fc.length) flux.push({ type: 'heartrate', data: temps.map((t) => valeurProche(fc, t)) });
  if (watts.length) flux.push({ type: 'watts', data: temps.map((t) => valeurProche(watts, t)) });
  if (cadences.length) flux.push({ type: 'cadence', data: temps.map((t) => valeurProche(cadences, t)) });
  return flux;
}

export interface EntreeFin {
  /** Le sport (type en base : Run, Ride, NordicSki, Other…). */
  type: string;
  debut: Date;
  /** Durée en mouvement, en secondes (sans les pauses). */
  dureeS: number;
  points: PointGps[];
  mesures: MesureFc[];
  watts?: MesureValeur[];
  cadences?: MesureValeur[];
  nom: string;
}

/** L'activité telle que l'import de fichiers la décrit : de là, on réutilise tout ce qui sait déjà l'écrire (flux compressés, trace GPX, FC max, puissance, cadence). */
export function activiteEnregistree(e: EntreeFin): ActiviteImportee {
  const r = resumeDirect(e.points, e.mesures, e.watts, e.cadences);
  const extras = {
    avg_watts: r.wattsMoyenne != null && r.wattsMoyenne > 0 ? r.wattsMoyenne : null,
    max_watts: r.wattsMax != null && r.wattsMax > 0 ? r.wattsMax : null,
    np: null,
    max_heartrate: r.fcMax,
    avg_cadence: r.cadenceMoyenne,
    calories: null,
    kj: null,
    avg_speed_kmh: null,
  };
  return {
    type: e.type,
    debut: e.debut,
    dureeS: e.dureeS,
    distanceKm: r.distanceM >= 10 ? Math.round(r.distanceM) / 1000 : null,
    denivele: e.points.some((p) => p.alt != null) ? r.denivele : null,
    fc: r.fcMoyenne,
    nom: e.nom,
    flux: fluxEnregistres(e.points, { mesures: e.mesures, watts: e.watts, cadences: e.cadences }),
    tours: [],
    extras: Object.values(extras).some((v) => v != null) ? extras : null,
  };
}

/** Le nom proposé : « Course à pied du soir »… simple : le sport et le moment de la journée. */
export function nomParDefaut(nomSport: string, debut: Date): string {
  const h = debut.getHours();
  const moment = h < 5 ? 'de nuit' : h < 12 ? 'du matin' : h < 14 ? 'du midi' : h < 18 ? "de l'après-midi" : h < 22 ? 'du soir' : 'de nuit';
  return `${nomSport} ${moment}`;
}

/** La ligne à écrire en base à la fin : l'activité enregistrée (saisie « manual »), avec sa trace, ses flux et sa FC. La charge est estimée d'après la durée (effort 5 sans autre info). */
export function ligneFin(e: EntreeFin): LigneSortie {
  const a = activiteEnregistree(e);
  const plus = donneesAEcrire(a, e.nom, new Date());
  const minutes = Math.max(1, Math.round(e.dureeS / 60));
  return {
    ...plus,
    source: 'manual',
    category: 'entrainement',
    name: e.nom,
    start_date_local: isoLocal(e.debut),
    sport: e.type,
    moving_time: Math.max(60, Math.round(e.dureeS)),
    tss: estimerTss(minutes, 5),
    rpe: null,
    sensation: null,
    distance_km: a.distanceKm,
    total_elevation_gain: a.denivele,
    avg_heartrate: a.fc,
    user_notes: null,
  };
}
