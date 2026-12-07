import { Stack } from 'expo-router';
import { usePalette } from '@/theme/usePalette';

// La pile d'un onglet : un seul écran (index), dont l'en-tête natif est réglé par <EnteteOnglet /> dans l'écran lui-même.
// Elle existe pour que l'onglet ait un vrai en-tête natif (le même que les pages des Paramètres).
export function PileOnglet() {
  const p = usePalette();
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: p.fond } }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
