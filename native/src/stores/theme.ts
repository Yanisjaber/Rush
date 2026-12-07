import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';
import { degeler, figer, fondreVers, fonduEnCours } from '@/theme/transition';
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

/** Applique le thème choisi, avec un fondu de TOUTES les couleurs (voir theme/transition.ts), et le garde pour les prochains lancements. */
export function definirTheme(choix: ChoixTheme): void {
  void SecureStore.setItemAsync(CLE, choix).catch(() => {});
  memoriser(choix);
  const schema = schemaDe(choix);
  const departClair = fonduEnCours() ? null : Appearance.getColorScheme() === 'light';
  if (choix === 'auto') {
    // Le thème de l'appareil n'est connu qu'une fois « auto » appliqué, et iOS met un instant à le donner : on fige l'écran pendant ce temps,
    // puis on lit la vraie valeur et on glisse vers elle. (Le lire tout de suite donnait la mauvaise : l'app partait vers l'autre thème, puis revenait.)
    figer(departClair === null ? 0.5 : departClair ? 1 : 0);
    Appearance.setColorScheme(schema);
    setTimeout(() => {
      const versClair = Appearance.getColorScheme() === 'light';
      if (departClair === versClair) degeler();
      else fondreVers(versClair ? 1 : 0, departClair === null ? 0.5 : departClair ? 1 : 0, () => {});
    }, 120);
    return;
  }
  const versClair = choix === 'clair';
  if (departClair === versClair) {
    Appearance.setColorScheme(schema);
    return;
  }
  // L'app glisse d'une palette à l'autre ; le système (barre d'état, barre du bas, claviers…) bascule à la toute fin, avec son propre fondu
  fondreVers(versClair ? 1 : 0, departClair === null ? 0.5 : departClair ? 1 : 0, () => Appearance.setColorScheme(schema));
}
