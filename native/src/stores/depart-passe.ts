import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useState } from 'react';

// L'écran « Deux pas » d'un compte neuf peut être passé (« Pas maintenant ») : l'Accueil normal s'ouvre alors, même sans donnée.
// Le choix est retenu sur le téléphone (une clé par compte, rien en base) ; il ne revient pas.
const cle = (userId: string) => `rush-depart-passe-${userId}`;

/** `passe` : null tant qu'on n'a pas lu le choix. */
export function useDepartPasse(userId: string | null): { passe: boolean | null; passer: () => void } {
  const [passe, setPasse] = useState<boolean | null>(null);

  useEffect(() => {
    if (!userId) return;
    let annule = false;
    SecureStore.getItemAsync(cle(userId))
      .then((v) => !annule && setPasse(v === '1'))
      .catch(() => !annule && setPasse(false)); // lecture impossible : l'écran s'affiche, on peut le passer
    return () => {
      annule = true;
    };
  }, [userId]);

  const passer = useCallback(() => {
    setPasse(true);
    if (userId) void SecureStore.setItemAsync(cle(userId), '1').catch(() => {});
  }, [userId]);

  return { passe, passer };
}
