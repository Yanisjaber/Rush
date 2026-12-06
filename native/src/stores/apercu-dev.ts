import { useSyncExternalStore } from 'react';

// Aperçu pour le développement : fait afficher l'écran « compte vide » de l'Accueil sur n'importe quel compte, sans rien modifier en base
// (affichage seulement, perdu à la fermeture de l'app). Ne sert que si `__DEV__` est vrai : aucun effet dans une build TestFlight.
export type ModeApercu = 'off' | 'vide' | 'vide-sans-sport';

let mode: ModeApercu = 'off';
const ecouteurs = new Set<() => void>();
const abonner = (fn: () => void) => {
  ecouteurs.add(fn);
  return () => {
    ecouteurs.delete(fn);
  };
};

/** Passe au mode suivant : off → vide (3 sports cochés) → vide sans sport → off */
export function modeApercuSuivant(): void {
  mode = mode === 'off' ? 'vide' : mode === 'vide' ? 'vide-sans-sport' : 'off';
  ecouteurs.forEach((fn) => fn());
}

export function useApercuDev(): ModeApercu {
  const m = useSyncExternalStore(abonner, () => mode, () => mode);
  return __DEV__ ? m : 'off';
}
