// Repos, notes et annotations du calendrier. Port de app/src/lib/data/annotations.js :
// pour l'instant seulement la lecture (ranger les notes par jour) ; la saisie et la validation viendront avec leur panneau.
//
// STOCKAGE :
//  - day_notes : une note sur une plage de dates { type: 'texte' | 'maladie' | 'blessure' | 'indisponible', text, color, from_date, to_date, details }
//  - rest_day  : un jour de repos par ligne { iso_date }
import { titreNote } from '../sante/sante-notes.ts';
import type { Note } from '../types.ts';

const COULEUR = /^#[0-9a-f]{6}$/i;

/** Notes qui recouvrent un jour donné. */
export const notesDuJour = (notes: Note[] | null | undefined, iso: string): Note[] => (notes || []).filter((n) => String(n.from_date) <= iso && iso <= String(n.to_date));

/** Une couleur de note venue de la base : on ne l'utilise que si c'est bien un #rrggbb, sinon la couleur par défaut. */
export const couleurNote = (couleur: unknown, parDefaut = '#60a5fa'): string => (typeof couleur === 'string' && COULEUR.test(couleur) ? couleur : parDefaut);

/** Le libellé d'une note : pour une maladie, une blessure ou une indisponibilité son titre (« Grippe », « Genou droit »), suivi de son texte ; pour une simple note, son texte. */
export const libelleNote = (n: Pick<Note, 'type' | 'text' | 'details'>): string => (n.type === 'texte' || !n.type ? n.text || 'Note' : n.text ? `${titreNote(n)} : ${n.text}` : titreNote(n));

/** Une blessure « en cours » : encore ouverte, sans date de fin (le détail `en_cours` de la note). */
export const estEnCours = (n: Pick<Note, 'type' | 'details'>): boolean => n.type === 'blessure' && n.details?.en_cours === true;

/**
 * Une blessure en cours dure jusqu'à aujourd'hui : sa fin se prolonge chaque jour sans qu'on y touche. Renvoie les notes avec cette fin à jour (les autres sont inchangées)
 * et les identifiants dont la fin enregistrée en base est en retard (à rafraîchir pour que le coach, qui lit la base, voie la blessure toujours ouverte).
 */
export function prolongerEnCours(notes: Note[], aujourdhui: string): { notes: Note[]; aRafraichir: string[] } {
  const aRafraichir: string[] = [];
  const suite = notes.map((n) => {
    if (!estEnCours(n)) return n;
    const fin = String(n.to_date).slice(0, 10);
    if (fin >= aujourdhui) return n;
    aRafraichir.push(n.id);
    return { ...n, to_date: aujourdhui };
  });
  return { notes: suite, aRafraichir };
}
