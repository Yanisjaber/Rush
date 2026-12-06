import { Stack } from 'expo-router';
import { BoutonRetour } from '@/components/ui/BoutonRetour';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Paramètres : une liste, puis un écran par section (Profil, Physiologie, Zones, Sports, Connexions).
export default function ParametresLayout() {
  const p = usePalette();
  return (
    <Stack
      screenOptions={({ navigation }) => ({
        // Section ouverte directement (ex. depuis « Trois pas » de l'Accueil) : seule dans la pile, iOS n'afficherait aucun retour.
        // Dans ce cas on pose notre bouton, qui ramène à l'écran d'avant.
        ...(navigation.getState().index > 0 ? {} : { headerLeft: () => <BoutonRetour /> }),
        headerStyle: { backgroundColor: 'transparent' },
        headerTransparent: true, // le dégradé du fond passe derrière l'en-tête (pas de bandeau noir)
        headerTintColor: p.texte,
        headerTitleStyle: { fontFamily: police.titre700 },
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        contentStyle: { backgroundColor: p.fond },
      })}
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
