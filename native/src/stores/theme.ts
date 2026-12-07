import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';
import { lireChoixTheme, schemaDe, type ChoixTheme } from '@/data/reglages/theme-choisi';

// Le thème choisi dans Paramètres, gardé sur le téléphone seulement (rien n'est écrit en base).
// On passe par Appearance.setColorScheme : tout ce qui suit le schéma du téléphone (palette, barre d'état, barre du bas native) suit le choix.
// « Auto » (et tant que rien n'est choisi) : l'app suit le réglage du téléphone.
const CLE = 'rush-theme';

// Le choix en cours (pour que le sélecteur de Paramètres l'affiche, « auto » compris)
let choixCourant: ChoixTheme = 'auto';
const ecouteurs = new Set<() => void>();
export function useChoixTheme(): ChoixTheme {
  return useSyncExternalStore(
    (e) => {
      ecouteurs.add(e);
      return () => void ecouteurs.delete(e);
    },
    () => choixCourant,
  );
}
function memoriser(c: ChoixTheme) {
  choixCourant = c;
  ecouteurs.forEach((e) => e());
}

/** Au démarrage : applique le choix gardé (s'il y en a un). */
export async function chargerTheme(): Promise<void> {
  try {
    const choix = lireChoixTheme(await SecureStore.getItemAsync(CLE));
    if (choix) {
      memoriser(choix);
      Appearance.setColorScheme(schemaDe(choix));
    }
  } catch {
    // Lecture impossible : on reste sur le réglage du téléphone
  }
}

/** Applique tout de suite le thème choisi et le garde pour les prochains lancements. */
export function definirTheme(choix: ChoixTheme): void {
  memoriser(choix);
  Appearance.setColorScheme(schemaDe(choix));
  void SecureStore.setItemAsync(CLE, choix).catch(() => {});
}
