import { Stack } from 'expo-router';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Ouvrir une section directement (ex. depuis « Trois pas » de l'Accueil) place d'abord la liste des Paramètres dans la pile (avec `withAnchor: true` côté appel) :
// sans elle, la section serait seule et iOS n'afficherait aucune flèche de retour.
export const unstable_settings = { anchor: 'index' };

// Paramètres : une liste, puis un écran par section (Profil, Physiologie, Zones, Sports, Connexions).
export default function ParametresLayout() {
  const p = usePalette();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: 'transparent' },
        headerTransparent: true, // le dégradé du fond passe derrière l'en-tête (pas de bandeau noir)
        headerTintColor: p.texte,
        headerTitleStyle: { fontFamily: police.titre700 },
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        contentStyle: { backgroundColor: p.fond },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="profil" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="physiologie" options={{ title: 'Physiologie' }} />
      <Stack.Screen name="zones" options={{ title: 'Zones' }} />
      <Stack.Screen name="sports" options={{ title: 'Mes sports' }} />
      <Stack.Screen name="connexions" options={{ title: 'Connexions' }} />
      <Stack.Screen name="synchro" options={{ title: 'Synchro Strava' }} />
      <Stack.Screen name="compte" options={{ title: 'Mon compte' }} />
      <Stack.Screen name="mot-de-passe" options={{ title: 'Mot de passe' }} />
      <Stack.Screen name="export" options={{ title: 'Exporter mes données' }} />
      <Stack.Screen name="confidentialite" options={{ title: 'Confidentialité' }} />
      <Stack.Screen name="widgets" options={{ title: 'Catalogue des widgets' }} />
    </Stack>
  );
}
