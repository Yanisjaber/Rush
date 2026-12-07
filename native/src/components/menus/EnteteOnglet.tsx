import { Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FiltreSports } from '@/components/graphes/BarreSports';
import { BoutonAjoutActivite } from '@/components/menus/BoutonAjoutActivite';
import { BoutonReglages } from '@/components/ui/BoutonReglages';
import { optionsEntete } from '@/theme/entete';
import { usePalette } from '@/theme/usePalette';

// L'en-tête des onglets (Accueil, Calendrier, Bilan, Santé) : c'est l'en-tête natif des autres pages (même fonction `optionsEntete`, donc même
// hauteur, même police et même flou qui apparaît quand du contenu passe dessous), avec en plus le filtre des sports à gauche
// (`gauche` le remplace : Santé y met son check-in) et le « + » et le rond de profil à droite. À poser dans l'écran de l'onglet.
// Le défilement de l'écran doit être en `contentInsetAdjustmentBehavior="automatic"` : iOS lui réserve alors la place de l'en-tête.
export function EnteteOnglet({ titre, gauche }: { titre: string; gauche?: ReactNode }) {
  const p = usePalette();
  return (
    <Stack.Screen
      options={{
        ...optionsEntete(p, titre, true),
        // Éléments « custom » avec hidesSharedBackground : iOS 26 ne les met pas dans sa pastille de verre, nos ronds gardent leur propre aspect
        unstable_headerLeftItems: () => [{ type: 'custom' as const, element: <View>{gauche !== undefined ? gauche : <FiltreSports />}</View>, hidesSharedBackground: true }],
        unstable_headerRightItems: () => [{ type: 'custom' as const, element: <OutilsDroite />, hidesSharedBackground: true }],
      }}
    />
  );
}

// Le « + » et le rond de profil dans un seul élément, espacés de 12 pt entre les deux ronds (4 pt de marge du « + » + 5 pt de marge du profil + 3 ici)
function OutilsDroite() {
  const haut = useSafeAreaInsets().top;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <BoutonAjoutActivite haut={haut} />
      <View style={{ marginLeft: 3 }}>
        <BoutonReglages />
      </View>
    </View>
  );
}
