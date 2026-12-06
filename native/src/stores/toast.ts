import { useEffect, useSyncExternalStore } from 'react';

// Les messages de l'app : un toast en haut de l'écran (pastille avec « ! » pour une erreur, neutre pour une info) qui disparaît seul.
// Remplace les phrases rouges ou orange posées sous les boutons. Un seul à la fois : le dernier remplace le précédent.
export type TypeToast = 'erreur' | 'info';
export interface Toast {
  id: number;
  message: string;
  type: TypeToast;
}

let courant: Toast | null = null;
let compteur = 0;
let minuteur: ReturnType<typeof setTimeout> | null = null;
const ecouteurs = new Set<() => void>();
const prevenir = () => ecouteurs.forEach((fn) => fn());

/** Durée d'affichage : 3 s, plus pour un long message (lecture), au plus 6 s. */
export const dureeToast = (message: string): number => Math.min(6000, Math.max(3000, message.length * 55));

export function afficherToast(message: string, type: TypeToast = 'erreur'): void {
  const texte = message.trim();
  if (!texte) return;
  if (minuteur) clearTimeout(minuteur);
  courant = { id: ++compteur, message: texte, type };
  prevenir();
  minuteur = setTimeout(masquerToast, dureeToast(texte));
}

export function masquerToast(): void {
  if (minuteur) clearTimeout(minuteur);
  minuteur = null;
  if (courant) {
    courant = null;
    prevenir();
  }
}

export function useToast(): Toast | null {
  return useSyncExternalStore(
    (fn) => {
      ecouteurs.add(fn);
      return () => {
        ecouteurs.delete(fn);
      };
    },
    () => courant,
    () => courant,
  );
}

/** Affiche en toast un message d'erreur d'écran dès qu'il change (et n'est pas vide). */
export function useToastErreur(message: string | null | undefined, type: TypeToast = 'erreur'): void {
  useEffect(() => {
    if (message) afficherToast(message, type);
  }, [message, type]);
}
