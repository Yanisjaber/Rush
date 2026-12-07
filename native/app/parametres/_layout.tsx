import { Stack } from 'expo-router';
import { FlecheRetour } from '@/components/ui/FlecheRetour';
import { optionsEntete } from '@/theme/entete';
import { usePalette } from '@/theme/usePalette';

// Paramètres : une liste, puis un écran par section (Profil, Physiologie, Zones, Sports, Connexions).
export default function ParametresLayout() {
  const p = usePalette();
  return (
    <Stack
      screenOptions={({ navigation, route }) => ({
        // Première page de la pile des Paramètres (la liste « Mon compte », ou une section ouverte seule depuis l'Accueil : « Trois pas », bandeau de connexion) :
        // iOS ne dessine aucune flèche native, on pose la nôtre, qui ramène en arrière. Le choix se fait page par page (et non d'après la page affichée),
        // sinon la liste perd sa flèche quand on revient d'une section.
        ...(navigation.getState().routes[0]?.key === route.key ? { headerLeft: () => <FlecheRetour /> } : {}),
        ...optionsEntete(p, undefined, true), // le dégradé du fond passe derrière l'en-tête (pas de bandeau noir)
        contentStyle: { backgroundColor: p.fond },
      })}
    >
      <Stack.Screen name="index" options={{ title: 'Mon compte' }} />
      <Stack.Screen name="profil" options={{ title: 'Profil' }} />
      <Stack.Screen name="physiologie" options={{ title: 'Physiologie' }} />
      <Stack.Screen name="zones" options={{ title: 'Zones' }} />
      <Stack.Screen name="sports" options={{ title: 'Mes sports' }} />
      <Stack.Screen name="connexions" options={{ title: 'Connexions' }} />
      <Stack.Screen name="synchro" options={{ title: 'Synchro des sorties' }} />
      <Stack.Screen name="compte" options={{ title: 'Mon compte' }} />
      <Stack.Screen name="mot-de-passe" options={{ title: 'Mot de passe' }} />
      <Stack.Screen name="export" options={{ title: 'Exporter mes données' }} />
      <Stack.Screen name="confidentialite" options={{ title: 'Confidentialité' }} />
      <Stack.Screen name="widgets" options={{ title: 'Catalogue des widgets' }} />
    </Stack>
  );
}
