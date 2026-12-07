import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

// Le thème du moment (clair ou sombre), lu UNE seule fois pour toute l'app.
// Le useColorScheme de React Native relit iOS à chaque redessin : un composant redessiné tôt (la ligne Apparence, dont le choix vient de changer)
// voyait le nouveau thème avant tous les autres, qui attendent le message d'iOS. Ici, tout le monde change au même moment : à ce message.
let clairMaintenant = Appearance.getColorScheme() === 'light';
const ecouteurs = new Set<() => void>();

Appearance.addChangeListener(({ colorScheme }) => {
  const clair = colorScheme === 'light';
  if (clair === clairMaintenant) return;
  clairMaintenant = clair;
  ecouteurs.forEach((e) => e());
});

function abonner(e: () => void) {
  ecouteurs.add(e);
  return () => void ecouteurs.delete(e);
}
const lire = () => clairMaintenant;

/** Vrai si le thème en cours est le clair. */
export function useSchemaClair(): boolean {
  return useSyncExternalStore(abonner, lire);
}
