import * as SecureStore from 'expo-secure-store';
import { useEffect, useSyncExternalStore } from 'react';
import type { ExerciceSeance } from '@/data/sports/seance-directe';

// La séance de muscu en cours d'enregistrement (voir app/enregistreur.tsx). La séance existe déjà en base (créée au démarrage, chaque série est écrite
// quand on la valide) : ici on garde seulement ce que la base ne sait pas : l'heure de départ, les exercices choisis (même sans série), l'exercice courant
// et l'heure de la dernière série validée (pour mesurer la récupération). Gardé aussi sur le téléphone : si l'app se ferme, on peut reprendre la séance.
// Rien de secret ici ; le coffre du téléphone sert juste de stockage qui survit à la fermeture.
export interface SeanceEnCours {
  /** Le compte à qui appartient la séance (on ne reprend jamais la séance d'un autre compte). */
  userId: string;
  /** L'identifiant de l'activité en base. */
  id: string;
  debutMs: number;
  /** Le début tel qu'il est écrit en base (heure locale). */
  debutIso: string;
  exercices: ExerciceSeance[];
  courant: string | null;
  /** L'heure de la dernière série validée : le chrono de récupération part de là. */
  dernierTopMs: number | null;
  /** Si la séance est en pause : depuis quand (ms). Le chrono de durée et le minuteur de repos sont figés. */
  pauseDepuisMs?: number | null;
  /** Le temps déjà passé en pause pendant cette séance (ms) : il ne compte pas dans la durée. */
  pauseTotaleMs?: number;
  /** La dernière série validée (celle dont on mesurera la récupération quand on validera la suivante). */
  derniereSerieId: string | null;
}

const CLE = 'rush-seance-en-cours';
let etat: SeanceEnCours | null = null;
let charge = false;
const ecouteurs = new Set<() => void>();
const prevenir = () => ecouteurs.forEach((f) => f());
const abonner = (f: () => void) => {
  ecouteurs.add(f);
  return () => {
    ecouteurs.delete(f);
  };
};

const garder = (suite: SeanceEnCours | null) => {
  etat = suite;
  prevenir();
  // Écriture sur le téléphone sans bloquer l'écran ; une panne de stockage ne doit jamais casser la séance
  (suite ? SecureStore.setItemAsync(CLE, JSON.stringify(suite)) : SecureStore.deleteItemAsync(CLE)).catch(() => {});
};

/** Relit la séance gardée sur le téléphone (une seule fois par lancement de l'app). */
export async function chargerSeanceEnCours(): Promise<void> {
  if (charge) return;
  charge = true;
  try {
    const brut = await SecureStore.getItemAsync(CLE);
    if (brut && !etat) {
      const lu = JSON.parse(brut) as Partial<SeanceEnCours>;
      if (typeof lu.id === 'string' && typeof lu.userId === 'string' && typeof lu.debutMs === 'number' && typeof lu.debutIso === 'string' && Array.isArray(lu.exercices)) {
        etat = {
          userId: lu.userId,
          id: lu.id,
          debutMs: lu.debutMs,
          debutIso: lu.debutIso,
          exercices: lu.exercices.filter((e) => e && typeof e.cle === 'string' && typeof e.nom === 'string' && typeof e.groupe === 'string'),
          courant: typeof lu.courant === 'string' ? lu.courant : null,
          dernierTopMs: typeof lu.dernierTopMs === 'number' ? lu.dernierTopMs : null,
          derniereSerieId: typeof lu.derniereSerieId === 'string' ? lu.derniereSerieId : null,
          pauseDepuisMs: typeof lu.pauseDepuisMs === 'number' ? lu.pauseDepuisMs : null,
          pauseTotaleMs: typeof lu.pauseTotaleMs === 'number' ? lu.pauseTotaleMs : 0,
        };
      }
    }
  } catch {
    // fichier illisible : on repart sans séance en cours
  }
  prevenir();
}

export const lireSeanceEnCours = (): SeanceEnCours | null => etat;

/** La séance en cours de ce compte (null s'il n'y en a pas, ou si elle appartient à un autre compte). */
export function useSeanceEnCours(userId: string | null | undefined): SeanceEnCours | null {
  useEffect(() => {
    chargerSeanceEnCours();
  }, []);
  const s = useSyncExternalStore(abonner, () => etat, () => etat);
  return s && userId && s.userId === userId ? s : null;
}

export const demarrerSeance = (s: Pick<SeanceEnCours, 'userId' | 'id' | 'debutMs' | 'debutIso'>) =>
  garder({ ...s, exercices: [], courant: null, dernierTopMs: null, derniereSerieId: null });

export function ajouterExercice(e: ExerciceSeance) {
  if (!etat) return;
  const deja = etat.exercices.some((x) => x.cle === e.cle);
  garder({ ...etat, exercices: deja ? etat.exercices : [...etat.exercices, { cle: e.cle, nom: e.nom, groupe: e.groupe }], courant: e.cle });
}

/** Change l'ordre des exercices : celui de l'index `de` passe à l'index `vers`. */
export function deplacerExercice(de: number, vers: number) {
  if (!etat || de === vers || de < 0 || vers < 0 || de >= etat.exercices.length || vers >= etat.exercices.length) return;
  const liste = [...etat.exercices];
  const [e] = liste.splice(de, 1);
  liste.splice(vers, 0, e);
  garder({ ...etat, exercices: liste });
}

/** Retire un exercice de la séance (ses séries sont supprimées à part, en base) ; s'il était ouvert, plus aucun n'est ouvert. */
export function retirerExercice(cle: string) {
  if (!etat) return;
  garder({ ...etat, exercices: etat.exercices.filter((x) => x.cle !== cle), courant: etat.courant === cle ? null : etat.courant });
}

/** Referme l'exercice ouvert (aucun exercice courant) : toutes les cartes sont repliées. */
export function replierExercice() {
  if (etat) garder({ ...etat, courant: null });
}

export function choisirExercice(cle: string) {
  if (etat && etat.exercices.some((x) => x.cle === cle)) garder({ ...etat, courant: cle });
}

/** Une série vient d'être validée : le chrono de récupération repart de maintenant. */
export function noterValidation(serieId: string, maintenantMs: number) {
  if (etat) garder({ ...etat, dernierTopMs: maintenantMs, derniereSerieId: serieId });
}

/** Met la séance en pause : la durée et le minuteur de repos se figent. */
export function mettreEnPause() {
  if (etat && etat.pauseDepuisMs == null) garder({ ...etat, pauseDepuisMs: Date.now() });
}

/** Reprend la séance : le temps de pause est mis de côté (hors durée) et le minuteur de repos repart là où il s'était arrêté. */
export function reprendreSeance() {
  if (!etat || etat.pauseDepuisMs == null) return;
  const pause = Math.max(0, Date.now() - etat.pauseDepuisMs);
  garder({ ...etat, pauseDepuisMs: null, pauseTotaleMs: (etat.pauseTotaleMs ?? 0) + pause, dernierTopMs: etat.dernierTopMs != null ? etat.dernierTopMs + pause : null });
}

export const terminerSeance = () => garder(null);
