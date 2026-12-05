import { useRouter } from 'expo-router';
import Reanimated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, LayoutAnimation, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, Vibration, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CarnetDirect } from '@/components/graphes/CarnetDirect';
import type { ChampSerie } from '@/components/graphes/PastillesCarnet';
import { FeuilleExercices } from '@/components/feuilles/FeuilleExercices';
import { ListeExercices } from '@/components/ui/ListeExercices';
import { FeuilleExercice } from '@/components/feuilles/FeuilleExercice';
import { fixerRepos, useReposExercices } from '@/stores/repos-exercices';
import { FeuilleReglagesSeance } from '@/components/feuilles/FeuilleReglagesSeance';
import { FeuilleFin } from '@/components/feuilles/FeuilleFin';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import { ChiffresSeance } from '@/components/ui/ChiffresSeance';
import { creerSortie, majDureeSortie, modifierSortie, sortieExiste, supprimerSortie } from '@/data/acces/api';
import { dateIsoLocale, formatNombre } from '@/data/outils/format';
import { brutDe, prochainNumero, reposMesure, validerSerie, type BrutSerie } from '@/data/sports/edition-serie';
import type { Exercice } from '@/data/sports/exercices';
import { resumeProgramme } from '@/data/sports/force';
import type { SerieForce } from '@/data/types';
import { SilhouetteCorps } from '@/components/corps/SilhouetteCorps';
import { musclesDeLaSeance } from '@/data/sports/muscles-seance';
import { CelebrationRecord } from '@/components/ui/CelebrationRecord';
import { bilanExercice } from '@/data/sports/progression-exercice';
import { chronoSeance, dureeSeance, etatExercice, exercicesDuProgramme, ligneDemarrage, ligneFin, programmePrevuAujourdhui, resumeSeance, nbSeriesDerniereFois, retirerLigneAVenir, serieProposee, type ExerciceSeance } from '@/data/sports/seance-directe';
import { useDonneesAccueil } from '@/hooks/useDonneesAccueil';
import { useHistoriqueExercices } from '@/hooks/useHistoriqueExercices';
import { useSeriesSeance } from '@/hooks/useSeriesSeance';
import { ajoutsChanges } from '@/stores/ajouts';
import { useAuth } from '@/stores/auth';
import { ajouterExercice, chargerSeanceEnCours, choisirExercice, demarrerSeance, lireSeanceEnCours, deplacerExercice, mettreEnPause, noterValidation, reprendreSeance, replierExercice, retirerExercice, terminerSeance, useSeanceEnCours } from '@/stores/seance-en-cours';
import { espace, rayon } from '@/theme/couleurs';
import { IconeSport } from '@/components/ui/IconeSport';
import { couleurSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'enregistreur de séance de muscu (maquettes 4 + 5 + 6 de la planche « L'enregistreur de séance ») :
//  - le bloc de séance : le temps qui court, les séries et le volume en direct ;
//  - le fil de la séance : un point par exercice (fait, en cours, à venir), l'exercice en cours déplié avec son tableau ;
//  - le gros bouton « Série faite » : il enregistre la série prévue (copie de la précédente, modifiable) et lance la récupération.
// La séance existe en base dès le démarrage et chaque série y est écrite quand on la valide : rien ne se perd si l'app se ferme (on reprend depuis le « + » du calendrier).
// L'ouverture et la fermeture d'un exercice glissent : les cartes se déplacent et se redimensionnent en douceur, le contenu apparaît et disparaît en fondu
const GLISSE = {
  duration: 320,
  create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  update: { type: LayoutAnimation.Types.spring, springDamping: 0.82 },
  delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
};
// Le fond rouge du balayage : invisible au repos et pendant un simple appui (la carte ne doit jamais laisser voir la poubelle), il apparaît en fondu avec le geste
function ActionSupprimer({ progress, largeur, etiquette, fond, children }: { progress: SharedValue<number>; largeur: number; etiquette: string; fond: string; children: ReactNode }) {
  // Le rouge fait toute la largeur de la carte : le balayage va jusqu'au bout (au-delà du seuil, la carte finit seule de sortir)
  const style = useAnimatedStyle(() => ({ opacity: interpolate(progress.value, [0, 0.05, 0.2], [0, 0, 1], 'clamp') }));
  return (
    <Reanimated.View accessible accessibilityLabel={etiquette} style={[styles.balayage, { backgroundColor: fond, width: largeur }, style]}>
      <View pointerEvents="none" style={{ position: 'absolute', left: -rayon.carte, top: 0, bottom: 0, width: rayon.carte, backgroundColor: fond }} />
      {children}
    </Reanimated.View>
  );
}

const animer = () => LayoutAnimation.configureNext(GLISSE);

export default function Enregistreur() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const userId = useAuth().session?.user.id ?? null;
  const seance = useSeanceEnCours(userId);
  const couleur = couleurSport(p, 'muscu');
  const [erreurDemarrage, setErreurDemarrage] = useState('');
  const lance = useRef(false);
  const derniereValidation = useRef(0); // l'heure de la dernière série validée à la main (0 = aucune depuis l'ouverture de l'écran)
  const balayes = useRef<Record<string, SwipeableMethods | null>>({}); // les cartes qu'on peut balayer, pour les refermer
  const nbSeriesVu = useRef(-1); // pour animer l'arrivée ou le départ d'une série
  const [picker, setPicker] = useState(false);
  const [fin, setFin] = useState(false);
  const [reglages, setReglages] = useState(false);
  const [nomSeance, setNomSeance] = useState('Séance de muscu');
  const [reposActif, setReposActif] = useState(true); // le suivi de la récupération (minuteur, temps notés)
  const [vibrer, setVibrer] = useState(true); // vibration quand le repos visé est atteint
  const [reposDefaut, setReposDefaut] = useState(120); // le repos visé par défaut (2 min) : le minuteur décompte depuis la coche
  const reposExos = useReposExercices(); // les repos propres à certains exercices
  const [menuExo, setMenuExo] = useState(false);
  const largeurCarte = useWindowDimensions().width - 2 * espace.e4; // la largeur d'une carte d'exercice (page moins ses marges)
  const [deplace, setDeplace] = useState(false); // un exercice est en cours de déplacement : le défilement et le balayage sont coupés
  // Le repos visé de l'exercice ouvert : le sien s'il en a un, sinon le défaut
  const cibleRepos = reposExos[seance?.courant ?? ''] ?? reposDefaut;
  const topVibre = useRef<number | null>(null); // la validation pour laquelle on a déjà vibré
  const [maintenant, setMaintenant] = useState(() => Date.now());
  // Ce que tu as touché sur chaque ligne à faire : clé « exercice#indice » ; seuls les champs corrigés y sont (les autres restent des valeurs proposées)
  const [brouillons, setBrouillons] = useState<Record<string, Partial<BrutSerie>>>({});
  // Combien de lignes à faire par exercice (une par défaut ; « Ajouter une série » en ajoute)
  const [nbAVenir, setNbAVenir] = useState<Record<string, number>>({});
  const [enCours, setEnCours] = useState(false);

  // La séance prévue aujourd'hui, si elle est reliée à un programme : alors on attend le « Commencer la séance » (le chrono ne part pas tout seul)
  const { donnees } = useDonneesAccueil();
  const [storeCharge, setStoreCharge] = useState(false);
  const [creation, setCreation] = useState(false);
  const programme = donnees ? programmePrevuAujourdhui(donnees.planifiees, donnees.force.programmes, dateIsoLocale()) : null;
  const monte = useRef(true);
  useEffect(() => {
    monte.current = true;
    return () => { monte.current = false; };
  }, []);

  // On relit d'abord la séance gardée sur le téléphone (pour ne pas en créer deux)
  useEffect(() => {
    if (!userId) return;
    let actif = true;
    (async () => {
      await chargerSeanceEnCours();
      // Une séance gardée sur le téléphone a pu être supprimée depuis : on ne reprend que celle qui existe encore en base
      const gardee = lireSeanceEnCours();
      if (gardee && gardee.userId === userId && !(await sortieExiste(userId, gardee.id))) terminerSeance();
      if (actif) setStoreCharge(true);
    })();
    return () => { actif = false; };
  }, [userId]);

  // Crée la séance en base et la démarre (le chrono part de là), avec les exercices donnés (ceux du programme, ou aucun)
  const demarrer = async (exercices: ExerciceSeance[]) => {
    if (!userId || lance.current) return;
    lance.current = true;
    setCreation(true);
    const debut = new Date();
    const ligne = ligneDemarrage(debut);
    const r = await creerSortie(userId, ligne);
    if (r.erreur || !r.data) {
      lance.current = false;
      if (monte.current) {
        setCreation(false);
        setErreurDemarrage(r.erreur || "Impossible de démarrer la séance.");
      }
      return;
    }
    demarrerSeance({ userId, id: r.data.id, debutMs: debut.getTime(), debutIso: ligne.start_date_local });
    for (const e of exercices) ajouterExercice(e);
    if (exercices[0]) choisirExercice(exercices[0].cle); // on commence par le premier exercice du programme
    ajoutsChanges();
  };

  // Séance libre : démarrage immédiat, sans choix imposé (l'écran propose « Ajouter un exercice »)
  useEffect(() => {
    if (!userId || !storeCharge || !donnees || programme) return;
    const deja = lireSeanceEnCours();
    if (deja && deja.userId === userId) return;
    void demarrer([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, storeCharge, donnees, programme]);

  // Le temps qui court
  // Le repos visé est atteint : une vibration, une seule fois par série
  const topMs = seance?.dernierTopMs ?? null;
  useEffect(() => {
    const hor = seance?.pauseDepuisMs ?? maintenant; // figée pendant la pause : pas de vibration pendant qu'on est en pause
    if (topMs != null && hor - topMs >= cibleRepos * 1000 && topVibre.current !== topMs) {
      topVibre.current = topMs;
      if (vibrer && reposActif) Vibration.vibrate();
    }
  }, [maintenant, topMs, cibleRepos, vibrer, reposActif, seance?.pauseDepuisMs]);

  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const force = useSeriesSeance(seance?.id ?? '', !!seance);
  const courantCle = seance?.courant ?? null;
  const courant = seance?.exercices.find((e) => e.cle === courantCle) ?? null;
  // Les séries des séances PASSÉES seulement (celles d'aujourd'hui, déjà écrites en base, ne servent pas de référence)
  // L'historique de TOUS les exercices de la séance (pour les records des cartes repliées) ; pendant un rechargement on garde le précédent, sans clignoter
  const clesSeance = useMemo(() => seance?.exercices.map((e) => e.cle) ?? [], [seance?.exercices]);
  const histo = useHistoriqueExercices(clesSeance);
  const dernierHisto = useRef<SerieForce[]>([]);
  if (!histo.chargement) dernierHisto.current = histo.series;
  const historiqueTous = (histo.chargement ? dernierHisto.current : histo.series).filter((s) => s.activity_id !== seance?.id);
  const historique = historiqueTous.filter((s) => s.exercise_key === courantCle);

  if (erreurDemarrage) {
    return (
      <View style={[styles.centre, { backgroundColor: p.fond }]}>
        <Text accessibilityRole="alert" style={[typo.corps, { color: p.danger, textAlign: 'center' }]}>{erreurDemarrage}</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={({ pressed }) => [styles.lienRetour, pressed && { opacity: 0.6 }]}>
          <Text style={[typo.corpsFort, { color: p.texte }]}>Retour</Text>
        </Pressable>
      </View>
    );
  }
  // Séance prévue avec un programme : on montre le programme, le chrono est à zéro jusqu'au « Commencer la séance »
  if (!seance && userId && storeCharge && programme && !creation) {
    const resumeProg = resumeProgramme(programme);
    return (
      <View style={[styles.page, { backgroundColor: p.fond, paddingTop: insets.top }]}>
        <View style={styles.haut}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Fermer" style={({ pressed }) => [styles.reduire, pressed && { opacity: 0.6 }]}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 9l6 6 6-6" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>{programme.name}</Text>
            <Text style={[typo.petit, { color: p.texteDoux }]}>Muscu · prévue aujourd'hui</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={{ padding: espace.e3, paddingBottom: espace.e5, gap: espace.e3 }}>
          <ChiffresSeance etiquette="PRÊT À COMMENCER" duree="0:00" series="0" tonnage="0" />
          <Text style={[typo.petit, { color: p.texteDoux }]}>{resumeProg.exercices} exercice{resumeProg.exercices > 1 ? 's' : ''} · {resumeProg.series} séries prévues</Text>
          {programme.exercises.map((e) => (
            <View key={e.key} style={[styles.replie, { borderColor: p.trait, backgroundColor: p.surface }]}>
              <View style={[styles.accent, { backgroundColor: p.traitFort }]} />
              <View style={{ flex: 1 }}>
                <Text style={[typo.corpsFort, { color: p.texte }]}>{e.name}</Text>
                <Text style={[typo.petit, { color: p.texteDoux }]}>{e.sets} × {e.reps}{Number(e.weight) > 0 ? ` · ${formatNombre(Number(e.weight))} kg` : ''}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={[styles.bas, { paddingBottom: Math.max(insets.bottom, espace.e3) }]}>
          <BoutonNatif taille="grand" libelle="Commencer la séance" accessibilityLabel="Commencer la séance : le chrono démarre" onPress={() => void demarrer(exercicesDuProgramme(programme))} teinte={couleur} />
        </View>
      </View>
    );
  }
  if (!seance || !userId) {
    return (
      <View accessible accessibilityLabel="Démarrage de la séance" style={[styles.centre, { backgroundColor: p.fond }]}>
        <ActivityIndicator color={p.texteDoux} />
      </View>
    );
  }

  const series = force.series;
  // Une série arrive (validée) ou part (décochée, supprimée) : la liste glisse au lieu de sauter
  if (nbSeriesVu.current !== series.length) {
    if (nbSeriesVu.current !== -1) animer();
    nbSeriesVu.current = series.length;
  }
  // En pause, l'horloge est figée au moment de la pause ; le temps déjà passé en pause ne compte pas dans la durée
  const enPause = seance.pauseDepuisMs != null;
  const horloge = seance.pauseDepuisMs ?? maintenant;
  const duree = dureeSeance(seance.debutMs + (seance.pauseTotaleMs ?? 0), horloge);
  const resume = resumeSeance(series);
  const seriesDe = (cle: string) => series.filter((s) => s.exercise_key === cle);
  const lignesCourant = courant ? seriesDe(courant.cle) : [];
  const numeroSuivant = prochainNumero(lignesCourant);
  // Un record battu en direct : le 1RM estimé de l'exercice dépasse tout l'historique (comme dans le récap de la séance)
  const bilan = courant && lignesCourant.length ? bilanExercice(lignesCourant, historiqueTous, courant.cle, seance.id, seance.debutIso) : null;
  const recordEnDirect = bilan?.record ? { rm: bilan.rm, ancienRm: bilan.ancienRm, indexMeilleure: bilan.indexMeilleure } : null;
  const recup = seance.dernierTopMs != null ? reposMesure(seance.dernierTopMs, horloge) : null;

  // Les lignes à faire de l'exercice courant : valeurs proposées (même numéro de série à la dernière séance), corrigées par ce que tu as saisi
  const restantes = numeroSuivant == null ? 0 : 61 - numeroSuivant; // combien de séries on peut encore ajouter (60 au plus)
  // Une ligne à faire à l'arrivée sur l'exercice ; ensuite seulement celles que tu ajoutes (valider une série n'en crée pas de nouvelle)
  // À l'ouverture d'un exercice : autant de lignes que la dernière fois (1 s'il n'a jamais été fait) ; ensuite, celles que tu ajoutes ou retires
  const nbDefaut = lignesCourant.length === 0 ? nbSeriesDerniereFois(historique) : 1;
  const nbLignes = courant ? Math.min(nbAVenir[courant.cle] ?? nbDefaut, restantes) : 0;
  const cleLigne = (k: number) => `${courant?.cle ?? ''}#${k}`;
  const brouillonDe = (k: number): BrutSerie => ({ ...serieProposee(lignesCourant, historique, numeroSuivant != null ? numeroSuivant + k : undefined), ...brouillons[cleLigne(k)] });
  const aVenir = courant && numeroSuivant != null
    ? Array.from({ length: nbLignes }, (_, k) => ({ numero: numeroSuivant + k, brouillon: brouillonDe(k), saisis: Object.keys(brouillons[cleLigne(k)] ?? {}) as ChampSerie[] }))
    : [];

  // Retire la ligne k (validée ou supprimée) : les lignes suivantes (et ce que tu y avais saisi) remontent d'un cran
  const retirerLigne = (k: number, minimum: number) => {
    if (!courant) return;
    const cle = courant.cle;
    setBrouillons((b) => retirerLigneAVenir(b, nbAVenir[cle] ?? nbDefaut, cle, k, minimum).brouillons);
    setNbAVenir((n) => ({ ...n, [cle]: retirerLigneAVenir({}, n[cle] ?? nbDefaut, cle, k, minimum).nb }));
  };

  const corrigerBrouillon = (k: number, champ: ChampSerie, saisie: string): string => {
    if (!courant) return '';
    const r = validerSerie({ ...brouillonDe(k), [champ]: saisie, repos: '' });
    if (!r.ok) return r.erreur;
    setBrouillons((b) => ({ ...b, [cleLigne(k)]: { ...b[cleLigne(k)], [champ]: saisie } }));
    return '';
  };

  // La coche d'une ligne : la série devient « faite » (numérotée à la suite des séries faites) et la récupération repart
  const serieFaite = async (k: number) => {
    if (!courant || enCours || k >= nbLignes || k > 0) return; // dans l'ordre : on ne coche pas une série avant celle qui la précède
    const v = validerSerie({ ...brouillonDe(k), repos: '' });
    if (!v.ok) return Alert.alert('Série non ajoutée', v.erreur);
    if (lireSeanceEnCours()?.pauseDepuisMs != null) reprendreSeance(); // valider une série pendant la pause la reprend
    if (numeroSuivant == null) return Alert.alert('Série non ajoutée', '60 séries au maximum pour un exercice.');
    // La série s'affiche TOUT DE SUITE (coche verte, ligne à faire retirée, récup relancée) ; l'enregistrement se fait derrière. S'il échoue, on remet la ligne et on le dit.
    const maintenantMs = Date.now();
    derniereValidation.current = maintenantMs; // seule une validation à l'instant peut déclencher la célébration d'un record
    // On note le repos visé (le minuteur), jamais le temps entre deux coches : celui-ci inclut la durée de la série elle-même. Validée avant la fin du minuteur : le temps écoulé.
    const frais = lireSeanceEnCours() ?? seance; // après une reprise, le point de départ du repos a été décalé de la durée de la pause
    const ecoule = reposMesure(frais.dernierTopMs, maintenantMs);
    const recupMesuree = !reposActif || ecoule == null ? null : Math.min(ecoule, cibleRepos);
    const precedente = series.find((s) => s.id === seance.derniereSerieId);
    const avant = { id: frais.derniereSerieId, top: frais.dernierTopMs };
    const saisie = brouillonDe(k);
    const cle = courant.cle;
    const { provisoire, suite } = force.ajouterVite(
      { activity_id: seance.id, date: seance.debutIso.slice(0, 10), exercise_key: cle, exercise_name: courant.nom, muscle_group: courant.groupe, position: seance.exercices.findIndex((e) => e.cle === cle), set_no: numeroSuivant },
      { reps: v.reps, weight_kg: v.weight_kg, rir: v.rir, rest_s: null },
    );
    animer();
    noterValidation(provisoire.id, maintenantMs);
    retirerLigne(k, 0); // la ligne validée devient une série faite ; une nouvelle ligne seulement si tu appuies sur « Ajouter une série »
    if (precedente && recupMesuree != null && precedente.rest_s == null && !precedente.id.startsWith('tmp-')) {
      force.modifier(precedente.id, { reps: precedente.reps, weight_kg: Number(precedente.weight_kg), rir: precedente.rir ?? null, rest_s: recupMesuree }).then((msg) => { if (msg) Alert.alert('Récupération non enregistrée', msg); }).catch(() => {});
    }
    const r = await suite;
    if (r.erreur || !r.serie) {
      // Échec : la série retirée de la liste, la ligne revient avec ses valeurs, le minuteur revient à l'état d'avant
      animer();
      setBrouillons((b) => {
        const rendu: Record<string, Partial<BrutSerie>> = {};
        for (const [c, val] of Object.entries(b)) {
          const m = /^(.*)#(\d+)$/.exec(c);
          if (m && m[1] === cle) rendu[`${cle}#${Number(m[2]) + 1}`] = val;
          else rendu[c] = val;
        }
        rendu[`${cle}#0`] = { reps: saisie.reps, poids: saisie.poids, rir: saisie.rir };
        return rendu;
      });
      setNbAVenir((n) => ({ ...n, [cle]: (n[cle] ?? 0) + 1 }));
      if (avant.id && avant.top != null) noterValidation(avant.id, avant.top);
      // La séance a-t-elle disparu de ton compte (supprimée ailleurs) ? Alors on en recommence une, au lieu de bloquer chaque série
      if (!(await sortieExiste(userId, seance.id))) {
        terminerSeance();
        lance.current = false;
        void demarrer([]);
        return Alert.alert('Séance recommencée', "Cette séance n'existait plus sur ton compte : une nouvelle séance vient de démarrer. Refais ta série.");
      }
      return Alert.alert('Série non enregistrée', `${r.erreur || "Impossible d'ajouter la série."} La ligne est revenue : revalide-la.`);
    }
    if (lireSeanceEnCours()?.derniereSerieId === provisoire.id) noterValidation(r.serie.id, lireSeanceEnCours()?.dernierTopMs ?? maintenantMs); // l'identifiant provisoire devient le vrai
    majDureeSortie(userId, seance.id, dureeSeance(seance.debutMs + (seance.pauseTotaleMs ?? 0), Date.now())).catch(() => {}); // pour qu'une séance interrompue garde une durée juste
  };

  // Décocher une série faite : elle repasse en ligne à faire, avec ses valeurs (elle est retirée de la séance tant qu'on ne la revalide pas)
  const decocher = async (s: SerieForce) => {
    if (!courant || enCours || s.id.startsWith('tmp-')) return; // une série en cours d'enregistrement ne se décoche pas
    const cle = courant.cle;
    setEnCours(true);
    const msg = await force.supprimer(s.id);
    setEnCours(false);
    if (msg) return Alert.alert('Série non décochée', msg);
    const { reps, poids, rir } = brutDe(s);
    // La ligne décochée passe en tête des lignes à faire : les autres descendent d'un cran
    setBrouillons((b) => {
      const suite: Record<string, Partial<BrutSerie>> = {};
      for (const [c, v] of Object.entries(b)) {
        const m = /^(.*)#(\d+)$/.exec(c);
        if (m && m[1] === cle) suite[`${cle}#${Number(m[2]) + 1}`] = v;
        else suite[c] = v;
      }
      suite[`${cle}#0`] = { reps, poids, rir };
      return suite;
    });
    setNbAVenir((n) => ({ ...n, [cle]: (n[cle] ?? nbDefaut) + 1 }));
  };

  // Balayer une carte vers la gauche : supprimer l'exercice (et ses séries) après confirmation
  const supprimerExercice = (e: ExerciceSeance, nbSeries: number) => {
    const fermer = () => balayes.current[e.cle]?.close();
    const faire = async () => {
      const mesSeries = seriesDe(e.cle);
      if (mesSeries.some((s) => s.id.startsWith('tmp-'))) { fermer(); return Alert.alert('Exercice non supprimé', 'Une série est en cours d\'enregistrement, réessaie dans un instant.'); }
      for (const s of mesSeries) {
        const msg = await force.supprimer(s.id);
        if (msg) { fermer(); return Alert.alert('Exercice non supprimé', msg); }
      }
      animer();
      retirerExercice(e.cle);
      setNbAVenir((n) => { const { [e.cle]: _, ...reste } = n; return reste; });
    };
    Alert.alert(
      `Supprimer « ${e.nom} » ?`,
      nbSeries ? `Ses ${nbSeries} série${nbSeries > 1 ? 's' : ''} disparaissent de la séance.` : 'Il disparaît de la séance.',
      [{ text: 'Annuler', style: 'cancel', onPress: fermer }, { text: 'Supprimer', style: 'destructive', onPress: () => void faire() }],
      { onDismiss: fermer },
    );
  };

  const choisir = (e: Exercice) => {
    animer();
    ajouterExercice({ cle: e.cle, nom: e.nom, groupe: e.groupe });
    setPicker(false);
  };

  const terminer = async (nom: string, rpe: number | null): Promise<string> => {
    const l = ligneFin(seance.debutIso, dureeSeance(seance.debutMs + (seance.pauseTotaleMs ?? 0) + (seance.pauseDepuisMs != null ? Date.now() - seance.pauseDepuisMs : 0), Date.now()), { nom, rpe });
    if (!l.ok) return l.erreur;
    const r = await modifierSortie(userId, seance.id, l.ligne);
    if (r.erreur) return r.erreur;
    const id = seance.id;
    terminerSeance();
    ajoutsChanges();
    router.replace({ pathname: '/seance', params: { id } });
    return '';
  };
  const supprimer = async (): Promise<string> => {
    const r = await supprimerSortie(userId, seance.id);
    if (r.erreur) return r.erreur;
    terminerSeance();
    ajoutsChanges();
    router.back();
    return '';
  };

  return (
    <View style={[styles.page, { backgroundColor: p.fond, paddingTop: insets.top }]}>
      {/* La barre du haut : réduire (la séance continue), titre, Terminer */}
      <View style={styles.haut}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Réduire la séance, elle continue" style={({ pressed }) => [styles.reduire, pressed && { opacity: 0.6 }]}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 9l6 6 6-6" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>Séance en cours</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <IconeSport sport="WeightTraining" taille={16} />
            <Text style={[typo.petit, { color: p.texteDoux }]}>Muscu</Text>
          </View>
        </View>
        <Pressable onPress={() => setReglages(true)} accessibilityRole="button" accessibilityLabel="Réglages de la séance" hitSlop={6} style={({ pressed }) => [styles.reglages, pressed && { opacity: 0.6 }]}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" accessible={false}>
            <Path d="M10.21 4.82 L10.40 1.93 L13.60 1.93 L13.79 4.82 A7.4 7.4 0 0 1 15.81 5.66 L18.00 3.75 L20.25 6.00 L18.34 8.19 A7.4 7.4 0 0 1 19.18 10.21 L22.07 10.40 L22.07 13.60 L19.18 13.79 A7.4 7.4 0 0 1 18.34 15.81 L20.25 18.00 L18.00 20.25 L15.81 18.34 A7.4 7.4 0 0 1 13.79 19.18 L13.60 22.07 L10.40 22.07 L10.21 19.18 A7.4 7.4 0 0 1 8.19 18.34 L6.00 20.25 L3.75 18.00 L5.66 15.81 A7.4 7.4 0 0 1 4.82 13.79 L1.93 13.60 L1.93 10.40 L4.82 10.21 A7.4 7.4 0 0 1 5.66 8.19 L3.75 6.00 L6.00 3.75 L8.19 5.66 A7.4 7.4 0 0 1 10.21 4.82 Z" stroke={p.texte} strokeWidth={2} strokeLinejoin="round" />
            <Circle cx={12} cy={12} r={3} stroke={p.texte} strokeWidth={2} />
          </Svg>
        </Pressable>
        <BoutonNatif libelle="Terminer" accessibilityLabel="Terminer la séance" onPress={() => setFin(true)} teinte={couleur} />
      </View>

      <ScrollView scrollEnabled={!deplace} contentContainerStyle={{ padding: espace.e4, paddingBottom: espace.e5, gap: espace.e3 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        {/* Le bloc de séance */}
        <ChiffresSeance corps={<SilhouetteCorps muscles={musclesDeLaSeance(series)} legendes={false} etiquette="Muscles travaillés" />} onCorps={() => router.push('/muscles-seance')} enPause={enPause} onPause={() => (enPause ? reprendreSeance() : mettreEnPause())} duree={chronoSeance(duree)} series={String(resume.series)} tonnage={formatNombre(resume.volume)} />

        {/* Le fil de la séance */}
        <ListeExercices
          cles={seance.exercices.map((x) => x.cle)}
          onGlisse={setDeplace}
          onDeplacer={(de, vers) => {
            animer();
            deplacerExercice(de, vers);
            const ordre = seance.exercices.map((x) => x.cle);
            const [m] = ordre.splice(de, 1);
            ordre.splice(vers, 0, m);
            void force.ordonner(ordre).then((msg) => { if (msg) Alert.alert('Ordre non enregistré', msg); });
          }}
          rendre={(cle) => {
            const e = seance.exercices.find((x) => x.cle === cle);
            if (!e) return null;
            const etat = etatExercice(e.cle, courantCle, series);
            const lignes = seriesDe(e.cle);
            const r = resumeSeance(lignes);
            const recordExo = lignes.length ? bilanExercice(lignes, historiqueTous, e.cle, seance.id, seance.debutIso).record : false;
            return (
              <View key={e.cle} style={styles.jalon}>
                <View style={styles.jalonContenu}>
                <ReanimatedSwipeable
                  ref={(r) => { balayes.current[e.cle] = r; }}
                  overshootRight={false}
                  rightThreshold={72}
                  friction={1.2}
                  enabled={!deplace}
                  onSwipeableOpen={() => supprimerExercice(e, lignes.length)} // seule la zone de droite existe : toute ouverture = suppression (la direction renvoyée est inversée selon les versions)
                  renderRightActions={(progress) => (
                    <ActionSupprimer progress={progress} largeur={largeurCarte} etiquette={`Supprimer ${e.nom}`} fond={p.danger}>
                      <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10 11v5M14 11v5" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
                    </ActionSupprimer>
                  )}
                  containerStyle={{ overflow: 'hidden', borderRadius: rayon.carte }}
                >
                  <View>
                  {etat === 'courant' ? (
                    <CarnetDirect
                      exercice={e}
                      lignes={lignes}
                      couleur={couleur}
                      aVenir={aVenir}
                      onBrouillon={corrigerBrouillon}
                      onValider={(k) => void serieFaite(k)}
                      onAjouterSerie={() => { if (!courant) return; animer(); setNbAVenir((n) => ({ ...n, [courant.cle]: (n[courant.cle] ?? nbDefaut) + 1 })); }}
                      onRetirerSerie={(k) => { animer(); retirerLigne(k, 0); }}
                      peutAjouter={nbLignes < restantes}
                      enCours={enCours}
                      recup={recup}
                      serieEnRepos={seance.derniereSerieId}
                      cibleRepos={cibleRepos}
                      onCible={(sec) => fixerRepos(e.cle, sec)}
                      onMenu={() => setMenuExo(true)}
                      record={recordEnDirect}
                      recupActive={reposActif}
                      onDecocher={(s) => void decocher(s)}
                      onReplier={() => { animer(); replierExercice(); }}
                      onModifier={(id, v) => (id.startsWith('tmp-') ? Promise.resolve('Cette série est en cours d\'enregistrement, réessaie dans un instant.') : force.modifier(id, v))}
                      onSupprimer={(id) => (id.startsWith('tmp-') ? Promise.resolve('Cette série est en cours d\'enregistrement, réessaie dans un instant.') : force.supprimer(id))}
                    />
                  ) : (
                    <Pressable
                      onPress={() => { animer(); choisirExercice(e.cle); }}
                      accessibilityRole="button"
                      accessibilityLabel={`${e.nom}, ${r.series} série${r.series > 1 ? 's' : ''}${etat === 'fait' ? ', fait' : ''}. Reprendre cet exercice`}
                      style={({ pressed }) => [styles.replie, { borderColor: p.trait, backgroundColor: pressed ? p.surface2 : p.surface }]}
                    >
                      <View style={[styles.accent, { backgroundColor: etat === 'fait' ? couleur : p.traitFort }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={[typo.corpsFort, { color: p.texte }]}>{e.nom}</Text>
                        <Text style={[typo.petit, { color: p.texteDoux }]}>{r.series ? `${r.series} série${r.series > 1 ? 's' : ''} · ${formatNombre(r.volume)} kg` : 'Aucune série'}</Text>
                      </View>
                      {recordExo ? (
                        <View accessible accessibilityLabel="Record battu sur cet exercice" style={[styles.badgeRecord, { backgroundColor: p.record }]}>
                          <Text style={[typo.micro, { color: p.encreSurCouleur, letterSpacing: 1 }]}>RECORD</Text>
                        </View>
                      ) : null}
                      {etat === 'fait' ? <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.ok} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg> : null}
                    </Pressable>
                  )}
                  </View>
                </ReanimatedSwipeable>
                </View>
              </View>
            );
          }}
        />
      </ScrollView>

      {/* Le gros bouton du bas : ajouter un exercice (les séries se valident avec la coche de leur ligne) */}
      <View style={[styles.bas, { paddingBottom: Math.max(insets.bottom, espace.e3) }]}>
        <BoutonNatif taille="grand" libelle="Ajouter un exercice" onPress={() => setPicker(true)} teinte={couleur} />
      </View>

      <FeuilleExercices ouvert={picker} onFermer={() => setPicker(false)} onChoisir={choisir} deja={seance.exercices.map((e) => e.cle)} couleur={couleur} />
      {courant ? (
        <FeuilleExercice
          ouvert={menuExo}
          onFermer={() => setMenuExo(false)}
          couleur={couleur}
          nom={courant.nom}
          reposActif={reposActif}
          repos={cibleRepos}
          onRepos={(sec) => fixerRepos(courant.cle, sec)}
          onDetail={() => { setMenuExo(false); router.push({ pathname: '/exercice', params: { cle: courant.cle, nom: courant.nom } }); }}
          onSupprimer={() => { setMenuExo(false); supprimerExercice(courant, lignesCourant.length); }}
        />
      ) : null}
      <FeuilleReglagesSeance ouvert={reglages} onFermer={() => setReglages(false)} couleur={couleur} reposActif={reposActif} onReposActif={setReposActif} repos={reposDefaut} onRepos={setReposDefaut} nom={nomSeance} onNom={setNomSeance} vibrer={vibrer} onVibrer={setVibrer} />
      <FeuilleFin ouvert={fin} onFermer={() => setFin(false)} couleur={couleur} dureeS={duree} series={resume.series} volume={resume.volume} nomInitial={nomSeance} onEnregistrer={terminer} onSupprimer={supprimer} />
      {/* Un record battu : la grande célébration */}
      <CelebrationRecord cle={courant?.cle ?? ''} nom={courant?.nom ?? ''} nbSeries={lignesCourant.length} rm={recordEnDirect?.rm ?? null} ancienRm={recordEnDirect?.ancienRm ?? null} validationMs={derniereValidation.current} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espace.e5, gap: espace.e3 },
  lienRetour: { minHeight: 44, paddingHorizontal: espace.e4, alignItems: 'center', justifyContent: 'center' },
  haut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, paddingHorizontal: espace.e2, paddingVertical: espace.e2 },
  reglages: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  reduire: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badgeRecord: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  // Le rouge est carré à gauche ; un prolongement (voir ActionSupprimer) passe SOUS le bord arrondi de la carte, sans cran. Pas de marge négative : elle fausserait la mesure du balayage (il s'arrêtait net).
  balayage: { width: 84, alignSelf: 'stretch', alignItems: 'flex-start', justifyContent: 'center', paddingLeft: 29 },
  jalon: { flexDirection: 'row', gap: espace.e3 },
  jalonContenu: { flex: 1, paddingBottom: espace.e3 },
  replie: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 56, borderWidth: 1, borderRadius: rayon.carte, padding: espace.e3 },
  accent: { width: 4, height: 22, borderRadius: 2 },
  ajouter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, borderWidth: 1, borderStyle: 'dashed', borderRadius: rayon.carte },
  bas: { paddingHorizontal: espace.e4, paddingTop: espace.e3 },
});
