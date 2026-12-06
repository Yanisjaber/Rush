import { useSyncExternalStore } from 'react';

// Faut-il cacher la barre d'onglets du bas ? Oui pendant le choix des sports d'un compte neuf : on n'est pas encore dans l'app.
let masquee = false;
const ecouteurs = new Set<() => void>();

export function masquerBarreOnglets(valeur: boolean): void {
  if (valeur === masquee) return;
  masquee = valeur;
  ecouteurs.forEach((fn) => fn());
}

export const useBarreOngletsMasquee = (): boolean =>
  useSyncExternalStore(
    (suite) => {
      ecouteurs.add(suite);
      return () => {
        ecouteurs.delete(suite);
      };
    },
    () => masquee,
    () => masquee,
  );
