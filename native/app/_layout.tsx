import { useCallback, useEffect, useMemo, useState } from 'react';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
// On importe chaque graisse par son chemin : ça n'embarque que les 6 fichiers utiles.
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { EcranChargement } from '@/components/ui/EcranChargement';
import { ZoneClavier } from '@/components/champs/ZoneClavier';
import '@/services/gps-activite'; // définit la tâche GPS : elle doit exister dès le lancement de l'app, avant que le système la réveille
import { ToastHote } from '@/components/ui/ToastHote';
import { useParcoursDev } from '@/stores/apercu-dev';
import { initAuth, useAuth } from '@/stores/auth';
import { marquerAccueilCharge, useAccueilCharge } from '@/stores/chargement';
import { reinitialiserDepartFiltre } from '@/stores/menu';
import { chargerTheme } from '@/stores/theme';
import { clair, sombre } from '@/theme/couleurs';
import { optionsEntete } from '@/theme/entete';
import { useSchemaClair } from '@/theme/schema';

// On garde l'écran de lancement natif affiché jusqu'à ce que tout soit prêt : pas de trou vide entre lui et l'app.
void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  // Le thème est celui choisi dans Paramètres (gardé sur le téléphone) ; sans choix, il suit le téléphone.
  const palette = useSchemaClair() ? clair : sombre;
  // Le thème de navigation d'Expo Router a un fond gris clair par défaut, qu'on voit pendant l'ouverture et la fermeture des pages : on lui donne le fond de l'app
  const themeNav = useMemo(() => ({ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: palette.fond, card: palette.fond } }), [palette.fond]);
  const { pret, session } = useAuth();
  const parcoursDev = useParcoursDev(); // développement : masque la session pour montrer le parcours d'un nouveau venu

  // Lit le thème choisi avant le premier affichage : sinon l'écran clignoterait dans l'autre thème
  const [themePret, setThemePret] = useState(false);
  useEffect(() => {
    void chargerTheme().finally(() => setThemePret(true));
  }, []);

  // Lit la session gardée dans le Trousseau, puis suit ses changements
  useEffect(() => {
    void initAuth();
  }, []);

  const [policesPretes, erreurPolices] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });

  // Si une police échoue, useFonts reste à false pour toujours : on affiche l'app quand même
  // avec les polices du système plutôt que de bloquer sur un écran vide.
  useEffect(() => {
    if (erreurPolices) console.warn('[polices] chargement impossible :', erreurPolices.message);
  }, [erreurPolices]);

  // Une fois l'app affichée, elle ne redisparaît jamais (une déconnexion ne doit pas la démonter)
  const [appPrete, setAppPrete] = useState(false);
  useEffect(() => {
    if (pret) setAppPrete(true);
  }, [pret]);

  // Polices et thème prêts : on peut retirer l'écran de lancement natif, l'écran de chargement prend le relais par-dessus
  // On attend aussi la lecture de la session (3 s au plus) : on sait alors, avant d'afficher quoi que ce soit, s'il faut l'écran de chargement
  const [attenteSessionFinie, setAttenteSessionFinie] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAttenteSessionFinie(true), 3000);
    return () => clearTimeout(t);
  }, []);
  const decorPret = (policesPretes || !!erreurPolices) && themePret && (pret || attenteSessionFinie);
  useEffect(() => {
    if (decorPret) void SplashScreen.hideAsync().catch(() => {});
  }, [decorPret]);

  const connecte = !!session && !parcoursDev;

  // L'écran de chargement (« À vos marques… ») dure 2,5 s au minimum et reste jusqu'à ce que l'Accueil ait ses données :
  // derrière lui, tout est déjà rempli (pas de spinner). Il n'apparaît que dans deux cas : tu es DÉJÀ connecté et l'app se lance,
  // ou tu viens de te connecter / de créer ton compte. Si tu arrives sur la page de connexion, il n'apparaît pas.
  const accueilCharge = useAccueilCharge();
  const [chargementFini, setChargementFini] = useState(false);
  const [passage, setPassage] = useState(0); // change à chaque nouvel affichage, pour relancer l'animation
  const [delaiDepasse, setDelaiDepasse] = useState(false);
  const [dejaConnecte, setDejaConnecte] = useState(connecte);
  if (dejaConnecte !== connecte) {
    // Connexion : on remet l'écran de chargement le temps que l'Accueil se remplisse. Déconnexion : rien à montrer.
    setDejaConnecte(connecte);
    if (connecte && appPrete) {
      setChargementFini(false);
      setDelaiDepasse(false);
      setPassage((n) => n + 1);
    }
  }
  useEffect(() => {
    if (!connecte) {
      marquerAccueilCharge(false);
      reinitialiserDepartFiltre(); // plus connecté (déconnexion, session expirée ou révoquée) : aucun filtre ne reste en mémoire
    }
  }, [connecte]);
  // Garde-fou : si les données tardent plus de 5 s, on affiche l'app quand même
  useEffect(() => {
    const t = setTimeout(() => setDelaiDepasse(true), 5000);
    return () => clearTimeout(t);
  }, [passage]);
  const finChargement = useCallback(() => setChargementFini(true), []);
  // Lancement sans session (passage 0) : la page de connexion s'affiche directement, sans « À vos marques »
  const sansChargement = chargementFini || (pret && !connecte && passage === 0);

  if (!decorPret) return null;

  return (
    <ThemeProvider value={themeNav}>
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: palette.fond }}>
      <StatusBar style={palette === clair ? 'dark' : 'light'} />
      {/* Toucher à côté d'un champ texte, n'importe où dans l'app, ferme le clavier et retire le curseur */}
      <ZoneClavier style={{ flex: 1 }}>
      {appPrete ? (
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.fond },
        }}
      >
        {/* Sans compte, seul l'écran de connexion existe : aucune autre adresse de l'app n'est atteignable */}
        <Stack.Protected guard={connecte}>
          <Stack.Screen name="(onglets)" />
          {/* Le détail d'une séance : un écran poussé par-dessus les onglets, avec son bouton retour */}
          <Stack.Screen
            name="seance"
            options={optionsEntete(palette, 'Séance')}
          />
          {/* Le détail d'un exercice de musculation : records, évolution et historique (on y arrive en touchant sa carte dans une séance) */}
          <Stack.Screen
            name="exercice"
            options={optionsEntete(palette, 'Exercice')}
          />
          {/* L'enregistreur de séance de muscu : plein écran par-dessus les onglets, il a sa propre barre du haut */}
          <Stack.Screen name="enregistreur" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
          {/* L'enregistreur des autres activités (course, vélo, ski, autres) : chrono, GPS et ceinture cardio */}
          <Stack.Screen name="enregistreur-activite" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
          {/* Les muscles de la séance en cours, ouverts depuis la vignette du corps de l'enregistreur */}
          <Stack.Screen name="muscles-seance" options={{ headerShown: false, presentation: 'formSheet', sheetAllowedDetents: [0.68], sheetGrabberVisible: true, sheetCornerRadius: 28 }} />
          {/* Une séance prévue ou une compétition en lecture, avec Modifier et Supprimer */}
          <Stack.Screen
            name="prevue"
            options={optionsEntete(palette, 'Séance prévue')}
          />
          {/* Le suivi des watts par kilo : tableau année par année et courbe, ouvert par le widget de Bilan › Records */}
          <Stack.Screen name="watts-kilo" options={optionsEntete(palette, 'Watts par kilo')} />
          {/* Les cycles d'entraînement : la liste, puis le formulaire pour en créer ou en modifier un */}
          <Stack.Screen name="cycles" options={optionsEntete(palette, 'Cycles')} />
          {/* Les écrans d'ajout du « + » du calendrier : un par type d'ajout, tous avec le même en-tête */}
          {['ajout-seance', 'ajout-sortie', 'ajout-import', 'ajout-competition', 'ajout-note'].map((nom) => (
            <Stack.Screen
              key={nom}
              name={`(ajouts)/${nom}`}
              options={optionsEntete(palette, { 'ajout-seance': 'Séance prévue', 'ajout-sortie': 'Activité faite', 'ajout-import': 'Importer une activité', 'ajout-competition': 'Compétition', 'ajout-note': 'Note' }[nom])}
            />
          ))}
          {/* Un objectif annuel du Bilan : créer, modifier ou supprimer */}
          <Stack.Screen name="objectifs" options={optionsEntete(palette, 'Objectifs')} />
          <Stack.Screen name="rm-estimes" options={optionsEntete(palette, '1RM estimés')} />
          <Stack.Screen name="objectif" options={optionsEntete(palette, 'Objectif')} />
          <Stack.Screen name="cycle" options={optionsEntete(palette, 'Cycle')} />
          {/* Les Paramètres : plein écran par-dessus les onglets, ouverts par la roue dentée (en haut à droite). Leur propre pile gère ses en-têtes. */}
          <Stack.Screen name="parametres" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!connecte}>
          <Stack.Screen name="connexion" />
          {/* Créer un compte : formulaire, code reçu par e-mail, puis « Compte activé » */}
          <Stack.Screen name="inscription" />
        </Stack.Protected>
      </Stack>
      ) : null}
      </ZoneClavier>
      {/* Les messages (erreurs, infos) : un toast au-dessus de tout, qui disparaît seul */}
      <ToastHote />
      {sansChargement ? null : <EcranChargement key={passage} pret={appPrete && (!connecte || accueilCharge || delaiDepasse)} onFin={finChargement} />}
    </GestureHandlerRootView>
    </ThemeProvider>
  );
}
