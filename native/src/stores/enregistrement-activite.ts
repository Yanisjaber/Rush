import { File, Paths } from 'expo-file-system';
import { useEffect, useSyncExternalStore } from 'react';
import { pointAcceptable, type MesureFc, type MesureValeur, type PointGps } from '@/data/sports/enregistrement-activite';

// L'activité en cours d'enregistrement (course, vélo, ski, autres : voir app/enregistreur-activite.tsx). Contrairement à la muscu, rien n'est écrit en base avant la fin :
// on garde ici le chrono, les points GPS et les mesures de la ceinture, et on les écrit d'un coup à « Terminer ».
// Le tout est aussi gardé dans un fichier du téléphone (toutes les 20 secondes) : si l'app est fermée ou plantée, on reprend le parcours là où il en était.
// Le fichier ne contient que ta position pendant l'activité : il est supprimé dès que l'activité est enregistrée ou abandonnée.
export interface ActiviteEnCours {
  /** Le compte à qui appartient l'activité (on ne reprend jamais celle d'un autre compte). */
  userId: string;
  /** Le sport, tel que stocké en base (Run, Ride, NordicSki, Other). */
  type: string;
  debutMs: number;
  /** Le GPS est-il activé pour cette activité ? */
  gps: boolean;
  /** Le nom repris d'une séance prévue choisie au départ (sinon un nom est proposé à la fin). */
  nom?: string;
  pauseDepuisMs: number | null;
  /** Le temps déjà passé en pause (ms) : il ne compte pas dans la durée. */
  pauseTotaleMs: number;
}

interface Contenu {
  activite: ActiviteEnCours;
  points: PointGps[];
  mesures: MesureFc[];
  watts?: MesureValeur[];
  cadences?: MesureValeur[];
}

const NOM_FICHIER = 'rush-enregistrement-activite.json';
const fichier = () => new File(Paths.document, NOM_FICHIER);

let etat: ActiviteEnCours | null = null;
let points: PointGps[] = [];
let mesures: MesureFc[] = [];
let watts: MesureValeur[] = [];
let cadences: MesureValeur[] = [];
let version = 0; // monte à chaque changement (de quoi redessiner l'écran)
let charge = false;
let derniereEcriture = 0;
const ecouteurs = new Set<() => void>();
const prevenir = () => {
  version += 1;
  ecouteurs.forEach((f) => f());
};
const abonner = (f: () => void) => {
  ecouteurs.add(f);
  return () => {
    ecouteurs.delete(f);
  };
};

/** Écrit tout sur le téléphone, sans bloquer l'écran ; une panne de stockage ne doit jamais casser l'activité. */
function ecrire(force = false) {
  const maintenant = Date.now();
  if (!force && maintenant - derniereEcriture < 20_000) return;
  derniereEcriture = maintenant;
  try {
    if (!etat) return;
    const f = fichier();
    if (!f.exists) f.create();
    f.write(JSON.stringify({ activite: etat, points, mesures, watts, cadences } satisfies Contenu));
  } catch {
    // tant pis : l'activité continue en mémoire
  }
}

function effacerFichier() {
  try {
    const f = fichier();
    if (f.exists) f.delete();
  } catch {
    // déjà parti
  }
}

/** Relit l'activité gardée sur le téléphone (une seule fois par lancement). Un fichier abîmé est ignoré. */
export function chargerActiviteEnCours(): void {
  if (charge) return;
  charge = true;
  try {
    const f = fichier();
    if (!f.exists || etat) return;
    const lu = JSON.parse(f.textSync()) as Partial<Contenu>;
    const a = lu.activite;
    if (!a || typeof a.userId !== 'string' || typeof a.type !== 'string' || typeof a.debutMs !== 'number' || !Array.isArray(lu.points) || !Array.isArray(lu.mesures)) return;
    etat = {
      userId: a.userId,
      type: a.type,
      debutMs: a.debutMs,
      gps: a.gps === true,
      nom: typeof a.nom === 'string' ? a.nom.slice(0, 120) : undefined,
      pauseDepuisMs: typeof a.pauseDepuisMs === 'number' ? a.pauseDepuisMs : null,
      pauseTotaleMs: typeof a.pauseTotaleMs === 'number' ? a.pauseTotaleMs : 0,
    };
    const nombre = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
    points = lu.points.filter((p): p is PointGps => !!p && nombre(p.t) && nombre(p.lat) && nombre(p.lon));
    mesures = lu.mesures.filter((m): m is MesureFc => !!m && nombre(m.t) && nombre(m.bpm));
    const valeurs = (l: unknown) => (Array.isArray(l) ? l.filter((m): m is MesureValeur => !!m && nombre(m.t) && nombre(m.v)) : []);
    watts = valeurs(lu.watts);
    cadences = valeurs(lu.cadences);
  } catch {
    // fichier illisible : on repart sans activité en cours
  }
  prevenir();
}

export const lireActiviteEnCours = (): ActiviteEnCours | null => etat;
export const lirePoints = (): PointGps[] => points;
export const lireMesures = (): MesureFc[] => mesures;
export const lireWatts = (): MesureValeur[] => watts;
export const lireCadences = (): MesureValeur[] => cadences;

/**
 * L'activité en cours de ce compte (null s'il n'y en a pas, ou si elle appartient à un autre compte), avec ses points et ses mesures.
 * Les listes sont les mêmes tableaux qui grossissent : `version` change à chaque nouveauté (à mettre dans les dépendances d'un useMemo).
 */
export function useActiviteEnCours(userId: string | null | undefined): { activite: ActiviteEnCours | null; points: PointGps[]; mesures: MesureFc[]; watts: MesureValeur[]; cadences: MesureValeur[]; version: number } {
  useEffect(() => {
    chargerActiviteEnCours();
  }, []);
  const v = useSyncExternalStore(abonner, () => version, () => version);
  const a = etat && userId && etat.userId === userId ? etat : null;
  return { activite: a, points: a ? points : [], mesures: a ? mesures : [], watts: a ? watts : [], cadences: a ? cadences : [], version: v };
}

export function demarrerActivite(a: Pick<ActiviteEnCours, 'userId' | 'type' | 'gps' | 'nom'>, maintenantMs = Date.now()) {
  etat = { ...a, debutMs: maintenantMs, pauseDepuisMs: null, pauseTotaleMs: 0 };
  points = [];
  mesures = [];
  watts = [];
  cadences = [];
  ecrire(true);
  prevenir();
}

/** Active ou coupe le GPS en route (sur « Autres », par exemple). */
export function reglerGps(actif: boolean) {
  if (!etat || etat.gps === actif) return;
  etat = { ...etat, gps: actif };
  ecrire(true);
  prevenir();
}

/** Les secondes écoulées depuis le début de l'activité, pauses comprises : c'est l'axe de temps des points et des mesures. */
const secondesDepuisDebut = (maintenantMs: number): number => Math.max(0, (maintenantMs - (etat?.debutMs ?? maintenantMs)) / 1000);

/** Des positions viennent d'arriver du GPS (tâche en arrière-plan ou écran ouvert) : on garde les bonnes, hors pause. */
export function ajouterPositions(positions: { lat: number; lon: number; alt: number | null; precision: number | null; instantMs: number }[]) {
  if (!etat || !etat.gps || etat.pauseDepuisMs != null) return;
  let change = false;
  for (const p of positions) {
    if (p.instantMs < etat.debutMs) continue;
    const nouveau: PointGps = { t: Math.round(secondesDepuisDebut(p.instantMs) * 10) / 10, lat: p.lat, lon: p.lon, alt: p.alt, precision: p.precision };
    if (pointAcceptable(points.length ? points[points.length - 1] : null, nouveau)) {
      points.push(nouveau);
      change = true;
    }
  }
  if (change) {
    ecrire();
    prevenir();
  }
}

/** Une mesure de la ceinture (en pause, on n'en garde pas : elle n'entre pas dans la moyenne). */
export function ajouterMesure(bpm: number, instantMs = Date.now()) {
  if (!etat || etat.pauseDepuisMs != null) return;
  mesures.push({ t: Math.round(secondesDepuisDebut(instantMs)), bpm });
  ecrire();
  prevenir();
}

/** Une mesure de puissance (watts) du capteur ; hors pause seulement. */
export function ajouterWatts(v: number, instantMs = Date.now()) {
  if (!etat || etat.pauseDepuisMs != null) return;
  watts.push({ t: Math.round(secondesDepuisDebut(instantMs)), v });
  ecrire();
  prevenir();
}

/** Une mesure de cadence (tours de pédale ou pas par minute) du capteur ; hors pause seulement. */
export function ajouterCadence(v: number, instantMs = Date.now()) {
  if (!etat || etat.pauseDepuisMs != null) return;
  cadences.push({ t: Math.round(secondesDepuisDebut(instantMs)), v });
  ecrire();
  prevenir();
}

export function mettreEnPauseActivite() {
  if (!etat || etat.pauseDepuisMs != null) return;
  etat = { ...etat, pauseDepuisMs: Date.now() };
  ecrire(true);
  prevenir();
}

export function reprendreActivite() {
  if (!etat || etat.pauseDepuisMs == null) return;
  etat = { ...etat, pauseDepuisMs: null, pauseTotaleMs: etat.pauseTotaleMs + Math.max(0, Date.now() - etat.pauseDepuisMs) };
  ecrire(true);
  prevenir();
}

/** La durée en mouvement (secondes), sans les pauses ; figée tant qu'on est en pause. */
export function dureeActiviteS(a: ActiviteEnCours, maintenantMs = Date.now()): number {
  const fin = a.pauseDepuisMs ?? maintenantMs;
  return Math.max(0, Math.round((fin - a.debutMs - a.pauseTotaleMs) / 1000));
}

/** L'activité est enregistrée ou abandonnée : on efface tout, y compris le fichier de position. */
export function terminerActivite() {
  etat = null;
  points = [];
  mesures = [];
  watts = [];
  cadences = [];
  effacerFichier();
  prevenir();
}
