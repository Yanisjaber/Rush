import { FondDegrade } from '@/components/ui/FondDegrade';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccueilSansDonnee } from '@/components/ecrans/AccueilSansDonnee';
import { BandeauConnexion } from '@/components/ecrans/BandeauConnexion';
import { BandeauEdition } from '@/components/ecrans/BandeauEdition';
import { BarreSports, useFlouSousBarre, useHautBarreSports } from '@/components/graphes/BarreSports';
import { BibliothequeWidgets } from '@/components/widgets/BibliothequeWidgets';
import { Bouton } from '@/components/ui/Bouton';
import { EtatVide } from '@/components/ecrans/EtatVide';
import { FeuilleWidget } from '@/components/feuilles/FeuilleWidget';
import { Boite, Emplacement, GrilleWidgets } from '@/components/widgets/GrilleWidgets';
import { destinationWidget } from '@/data/accueil/destinations';
import { solitaires } from '@/data/accueil/grille';
import { ListeTriable } from '@/components/ui/ListeTriable';
import { Onboarding } from '@/components/ecrans/Onboarding';
import { construireContexte } from '@/data/accueil/contexte';
import { bandeauConnexionVisible, compteVide as estCompteVide } from '@/data/accueil/etat-accueil';
import { disponibles, disponiblesOnglet, ONGLETS_PERSONNALISABLES, WIDGETS, type IdWidget, composerOnglet, compositionAuto, compositionSport, type WidgetPlace } from '@/data/accueil/registre';
import { onboardingNecessaire } from '@/data/sports/sports-choisis';
import { quitterApercuAccueil, useApercuDev, useSportsApercu } from '@/stores/apercu-dev';
import { useDonneesAccueil } from '@/hooks/useDonneesAccueil';
import { useAuth } from '@/stores/auth';
import { useBandeauConnexion } from '@/stores/bandeau-connexion';
import { useDepartPasse } from '@/stores/depart-passe';
import { ajouter, annulerEdition, changerTaille, chargerDisposition, deplacerWidget, demarrerEdition, listeEnEdition, reinitialiserAuto, retirer, terminerEdition, useDisposition } from '@/stores/disposition';
import { estMultiple, famillesDuFiltre } from '@/data/sports/filtre';
import { useMenu } from '@/stores/menu';
import { espace, rayon } from '@/theme/couleurs';
import { HAUT_PAGE, MARGE_PAGE } from '@/theme/entete';
import { SPORTS, type CleSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { COMPOSANTS, WidgetBientot } from '@/widgets/registre-composants';

// Accueil : les widgets du sport choisi dans la barre du haut, avec les données du compte.
export default function Accueil() {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const flou = useFlouSousBarre(true);
  const hautBarre = useHautBarreSports(true); // le défilement est en « automatic » : iOS ajoute déjà la barre d'état
  const router = useRouter();
  const { filtre, familles } = useMenu();
  const { donnees, chargement, actualisation, recharger } = useDonneesAccueil();

  const contexte = useMemo(() => (donnees ? construireContexte(donnees, filtre) : null), [donnees, filtre]);

  // Compte neuf : aucune donnée (même ancienne) et aucune connexion. Une connexion, ou une vieille sortie, suffit à avoir un accueil normal.
  const { session } = useAuth();
  const uid = session?.user.id ?? null;
  const bandeau = useBandeauConnexion(uid);
  const depart = useDepartPasse(uid); // « Pas maintenant » sur l'écran Deux pas : on ouvre l'Accueil normal
  const apercu = useApercuDev();
  const sportsApercu = useSportsApercu(); // développement seulement : simule un compte vide sans toucher au compte
  const compteVide = apercu === 'vide' || apercu === 'vide-sans-sport' || (!!donnees && estCompteVide(donnees) && depart.passe !== true);

  // « Pas maintenant » passé sans rien importer : l'Accueil montre un grand message puis des widgets en silhouettes
  const sansDonnee = apercu === 'vide-passe' || (apercu === 'off' && !!donnees && estCompteVide(donnees) && depart.passe === true);

  // Compte neuf qui n'a jamais choisi ses sports : on les lui demande d'abord (voir onboardingNecessaire)
  const onboarding =
    apercu === 'off' &&
    !!donnees &&
    !donnees.erreur &&
    onboardingNecessaire({
      sportsEnregistres: donnees.sportsChoisis,
      nbSeances: donnees.seances.length + donnees.dernieres.length,
      aForce: donnees.force.series.length > 0 || donnees.force.programmes.length > 0,
      aHyrox: donnees.hyrox.tests.length > 0,
    });

  // La disposition (celle de l'utilisateur ou l'automatique) se charge une fois les données là, et se recompose quand ses sports changent
  const disp = useDisposition();
  const cleFamilles = familles.join(',');
  useEffect(() => {
    if (donnees && uid && familles.length) void chargerDisposition(uid, familles);
    // cleFamilles : la liste change d'identité à chaque rendu du store, son contenu seul compte
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!donnees, uid, cleFamilles]);

  const enEdition = disp.enEdition;
  // Le widget dont la fenêtre de modification (crayon) est ouverte
  const [modif, setModif] = useState('');
  const [enGlisse, setEnGlisse] = useState(false);
  const defile = useRef<ComponentRef<typeof ScrollView>>(null);
  const decalageDefilement = useRef(0);
  const hauteurEcran = useWindowDimensions().height; // se met à jour à la rotation
  // En quittant l'édition (Terminer, Annuler, réinitialisation), la fenêtre de modification se ferme
  useEffect(() => {
    if (!enEdition) setModif('');
  }, [enEdition]);
  const base = disp.pret ? disp.widgets : compositionAuto(familles);
  const widgets = useMemo(() => {
    if (enEdition) return listeEnEdition(disp);
    // Un onglet de sport reçoit sa propre composition automatique (tout l'écran pour ce sport) tant que l'accueil n'est pas personnalisé ;
    // sinon, ce que l'utilisateur a choisi, filtré pour ce sport
    // Plusieurs sports cochés : la composition automatique de ces sports ensemble (on ne personnalise que « Tous » et un sport seul)
    const liste = filtre === 'tout' ? base : estMultiple(filtre) ? compositionSport(famillesDuFiltre(filtre) ?? []) : disp.auto && !ONGLETS_PERSONNALISABLES.includes(filtre) ? compositionSport([filtre]) : composerOnglet(base, filtre, disp.onglets);
    return liste;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disp, base, filtre, enEdition]);
  // Onglet qu'on modifie : Muscu ou Hyrox ont leur propre composition ; ailleurs on modifie l'onglet « Tout »
  const ongletAModifier = ONGLETS_PERSONNALISABLES.includes(filtre) ? filtre : 'tout';
  const aAjouter = enEdition ? (disp.ongletEdition !== 'tout' ? disponiblesOnglet(widgets, disp.ongletEdition) : disponibles({ widgets }, familles)) : [];

  // « Réinitialiser » efface la personnalisation et enregistre tout de suite : on demande confirmation (un tap de travers à côté de Terminer)
  const confirmerReinitialisation = () =>
    Alert.alert(
      ONGLETS_PERSONNALISABLES.includes(disp.ongletEdition) ? 'Remettre cet onglet par défaut ?' : "Remettre l'accueil par défaut ?",
      'Ta disposition actuelle sera perdue.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Réinitialiser', style: 'destructive', onPress: () => void reinitialiserAuto() },
      ],
    );

  const nomPersonnaliser = ONGLETS_PERSONNALISABLES.includes(filtre) ? `Personnaliser l'onglet ${SPORTS[filtre as CleSport]?.court ?? filtre}` : "Personnaliser l'accueil";

  // Un S seul sur sa ligne est centré (voir solitaires)
  const seuls = solitaires(widgets.map((w) => w.taille));

  const rendre = (w: WidgetPlace) => {
    if (!contexte) return null;
    const Composant = COMPOSANTS[w.id];
    const boite = (
      <Boite key={w.id} taille={w.taille}>
        {/* XS, S et M : la tuile (chiffre clé) ; L : le grand format du widget */}
        {Composant ? <Composant contexte={contexte} taille={w.taille} tuile={w.taille !== 'l'} /> : <WidgetBientot id={w.id} />}
      </Boite>
    );
    // Le toucher ouvre l'écran lié au widget (séance, objectif, onglet) ; sans destination, la carte reste fixe
    const dest = destinationWidget(w.id, contexte);
    if (!dest) return boite;
    const ouvrir = () => (dest.type === 'ecran' ? router.push({ pathname: dest.pathname, params: dest.params }) : router.navigate(dest.chemin));
    return (
      <Pressable onPress={ouvrir} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] })}>
        {boite}
      </Pressable>
    );
  };

  // Compte neuf qui n'a jamais choisi ses sports : on les lui demande d'abord
  if (onboarding || apercu === 'onboarding') return <Onboarding />;

  return (
    <View style={[styles.page, { backgroundColor: 'transparent' }]}>
      <FondDegrade />
      <BarreSports titre="Accueil" flotte progres={flou.progres} />
      <ScrollView
        ref={defile}
        scrollEnabled={!enGlisse}
        scrollEventThrottle={16}
        onScroll={(e) => {
          decalageDefilement.current = e.nativeEvent.contentOffset.y;
          flou.onScroll(e);
        }}
        contentContainerStyle={[styles.contenu, { paddingTop: hautBarre + HAUT_PAGE, paddingBottom: 16 + (enEdition ? 100 : 0) }]}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={enEdition ? undefined : <RefreshControl refreshing={actualisation} onRefresh={recharger} tintColor={p.texteDoux} />}
      >
        {/* Pas de titre à l'écran (la barre des sports et l'onglet du bas disent déjà où on est) ; VoiceOver le lit quand même */}
        <Text accessibilityRole="header" style={styles.titreInvisible}>
          Accueil
        </Text>

        {chargement ? (
          <View accessible accessibilityLabel="Chargement de tes données" style={styles.attente}>
            <ActivityIndicator color={p.texteDoux} />
            <Text style={[typo.petit, { color: p.texteDoux }]}>Chargement de tes données…</Text>
          </View>
        ) : (
          <>
            {donnees?.erreur ? <Avis texte={donnees.erreur} /> : null}
            {donnees?.erreurSport ? <Avis texte={donnees.erreurSport} /> : null}
            {disp.message && !enEdition ? <Avis texte={disp.message} /> : null}
            {donnees && !enEdition && bandeauConnexionVisible(donnees, bandeau.ferme) ? <BandeauConnexion onFermer={bandeau.fermer} /> : null}
            {enEdition ? (
              <ListeTriable
                ids={widgets.map((w) => w.id)}
                onModifier={setModif}
                onDeplacer={deplacerWidget}
                onGlisse={setEnGlisse}
                defilement={{ decalage: decalageDefilement, vers: (y) => defile.current?.scrollTo({ y, animated: false }), haut: 140, bas: hauteurEcran - 120 }}
                nom={(id) => WIDGETS[id as IdWidget]?.nom ?? id}
                taille={(id) => widgets.find((w) => w.id === id)?.taille ?? 'm'}
                rendre={(id) => rendre(widgets.find((w) => w.id === id) as WidgetPlace)}
              />
            ) : null}
            {compteVide && !enEdition ? <EtatVide hauteur={hauteurEcran * 0.62} onPasser={apercu !== 'off' ? quitterApercuAccueil : depart.passer} sports={apercu === 'vide' ? sportsApercu : apercu === 'vide-sans-sport' ? [] : donnees?.sportsChoisis ?? null} /> : null}
            {sansDonnee && !enEdition ? <AccueilSansDonnee widgets={widgets} /> : null}
            {enEdition || compteVide || sansDonnee ? null : (
              <GrilleWidgets>
                {widgets.map((w, i) => (
                  <Emplacement key={w.id} taille={w.taille} seul={seuls[i]}>
                    {rendre(w)}
                  </Emplacement>
                ))}
              </GrilleWidgets>
            )}
            {enEdition ? <BibliothequeWidgets ids={aAjouter} onAjouter={ajouter} /> : null}
            {!enEdition && !compteVide && !sansDonnee && disp.pret ? (
              <Bouton variante="discret" onPress={() => demarrerEdition(ongletAModifier)}>
                {nomPersonnaliser}
              </Bouton>
            ) : null}
          </>
        )}
      </ScrollView>
      {enEdition ? (
        // En bas, au-dessus du menu : Terminer, Annuler, Réinitialiser
        <View pointerEvents="box-none" style={[styles.bas, { bottom: bas + 16 }]}>
          <BandeauEdition onTerminer={() => void terminerEdition()} onAnnuler={annulerEdition} onAuto={confirmerReinitialisation} />
        </View>
      ) : null}
      <FeuilleWidget
        id={enEdition && widgets.some((w) => w.id === modif) ? modif : null}
        taille={widgets.find((w) => w.id === modif)?.taille ?? 'm'}
        onTaille={changerTaille}
        onSupprimer={(id) => {
          setModif('');
          retirer(id);
        }}
        onFermer={() => setModif('')}
      />
    </View>
  );
}

// Un message d'erreur qui accompagne l'écran (erreur de lecture) : jamais de texte brut venu de la base
function Avis({ texte }: { texte: string }) {
  const p = usePalette();
  return (
    <View accessible accessibilityRole="alert" style={[styles.avis, { backgroundColor: p.surface, borderLeftColor: p.alerte }]}>
      <Text style={[typo.petit, { color: p.texte }]}>{texte}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bas: { position: 'absolute', left: 12, right: 12, gap: 8 },
  contenu: { paddingHorizontal: MARGE_PAGE, paddingTop: HAUT_PAGE, gap: espace.e4 },
  titreInvisible: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  attente: { alignItems: 'center', gap: espace.e3, paddingVertical: espace.e7 },
  avis: { borderRadius: rayon.base, borderLeftWidth: 4, paddingHorizontal: 14, paddingVertical: 12 },
});
