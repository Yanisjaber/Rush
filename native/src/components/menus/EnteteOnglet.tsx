import { Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { BarreSports } from '@/components/graphes/BarreSports';

// L'en-tête des onglets (Accueil, Calendrier, Bilan, Santé) : une barre fixe dessinée par l'app, en haut de la page (la même que celle du Coach) :
// le filtre des sports à gauche (`gauche` le remplace : Santé y met son check-in), le titre au centre, le « + » et le rond de profil à droite.
// L'en-tête natif d'iOS est coupé : il floutait le contenu qui passait dessous, mais pas les boutons natifs (verre), qui restaient visibles sous la barre.
// Ici le défilement commence SOUS la barre (elle est dans le flux de la page) : tout ce qui dépasse est coupé net, boutons natifs compris.
// À poser en premier dans l'écran de l'onglet ; son défilement doit être en `contentInsetAdjustmentBehavior="never"` (la barre réserve elle-même la place).
export function EnteteOnglet({ titre, gauche }: { titre: string; gauche?: ReactNode }) {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <BarreSports titre={titre} gauche={gauche} />
    </>
  );
}
