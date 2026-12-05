import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { CarteDirect } from '@/components/graphes/CarteDirect';
import { EcranDepartActivite } from '@/components/ui/EcranDepartActivite';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import { IconeSport } from '@/components/ui/IconeSport';
import { creerSortie } from '@/data/acces/api';
import { dateIsoLocale } from '@/data/outils/format';
import { familleAffichage } from '@/data/sports/familles';
import { useDonneesAccueil } from '@/hooks/useDonneesAccueil';
import { chronoSeance } from '@/data/sports/seance-directe';
import {
  allureSParKm, allureTexte, avecGpsParDefaut, distanceTexte, ligneFin, nomParDefaut, NOMS_ZONES, resumeDirect, virgule, vitesseEnKmh, vitesseKmh, zoneFc, type PointGps,
} from '@/data/sports/enregistrement-activite';
import { nomDuType } from '@/data/sports/catalogue-sports';
import { arreterGps, demarrerGps } from '@/services/gps-activite';
import { arreterRecherche, ceintureReliee, chercherCapteurs, deconnecterTous, reconnecterDerniers, useCapteurs } from '@/services/capteurs-ble';
import { PanneauCapteurs } from '@/components/ui/PanneauCapteurs';
import { ajoutsChanges } from '@/stores/ajouts';
import { useAuth } from '@/stores/auth';
import {
  demarrerActivite, dureeActiviteS, mettreEnPauseActivite, reglerGps, reprendreActivite, terminerActivite, useActiviteEnCours,
} from '@/stores/enregistrement-activite';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { couleurSportType } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'enregistreur d'une activité autre que la muscu (course, vélo, ski, autres) : un chrono, la FC de la ceinture Bluetooth si elle est reliée,
// et les infos du GPS du téléphone (distance, allure ou vitesse, dénivelé, trace du parcours) pour les sports de déplacement.
// Maquette 3 du 5 déc. 2026 : la FC en grand dans un anneau de la couleur de sa zone, les chiffres du GPS dessous, la trace, puis Pause et Terminer.
// Rien n'est écrit en base avant « Terminer » ; tout est gardé sur le téléphone en attendant (voir stores/enregistrement-activite.ts).
const COULEURS_ZONES = ['#6C7A89', '#3D8BFF', '#3DCB7A', '#F5C842', '#FF4D5E'];

export default function EnregistreurActivite() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { type: typeParam } = useLocalSearchParams<{ type?: string }>();
  const userId = useAuth().session?.user.id ?? null;
  const { activite, points, mesures, watts, cadences, version } = useActiviteEnCours(userId);
  const capteurs = useCapteurs();
  const [maintenant, setMaintenant] = useState(Date.now());
  const [fenetreCapteurs, setFenetreCapteurs] = useState(false);
  const [enregistre, setEnregistre] = useState(false);
  const [message, setMessage] = useState('');

  const type = activite?.type ?? (typeof typeParam === 'string' ? typeParam : 'Other');
  const couleur = couleurSportType(p, type);

  // L'activité gardée sur le téléphone est relue au premier affichage : tant que ce n'est pas fait, on ne montre pas l'écran de départ par erreur
  const [pret, setPret] = useState(false);
  useEffect(() => setPret(true), []);
  const { donnees } = useDonneesAccueil();
  const prevues = useMemo(() => {
    const jour = dateIsoLocale();
    return (donnees?.planifiees ?? [])
      .filter((x) => x.category !== 'competition' && String(x.date).slice(0, 10) >= jour && familleAffichage(x.sport) === familleAffichage(type))
      .sort((x, y) => String(x.date).localeCompare(String(y.date)))
      .slice(0, 12);
  }, [donnees, type]);

  // Le GPS démarre (ou redémarre après une fermeture de l'app) tant que l'activité l'utilise
  const gpsVoulu = activite?.gps === true;
  useEffect(() => {
    if (!gpsVoulu) {
      void arreterGps();
      return;
    }
    let annule = false;
    void demarrerGps().then((r) => {
      if (annule || r === 'ok') return;
      reglerGps(false);
      setMessage(r === 'refuse' ? "Le GPS est refusé : autorise la localisation de Rush dans Réglages pour enregistrer le parcours." : "Le GPS n'est pas disponible sur ce téléphone pour l'instant.");
    });
    return () => {
      annule = true;
    };
  }, [gpsVoulu]);

  // Les derniers capteurs utilisés se reconnectent tout seuls
  useEffect(() => {
    void reconnecterDerniers();
  }, []);

  // Le chrono avance chaque seconde
  useEffect(() => {
    const id = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const enPause = activite?.pauseDepuisMs != null;
  const duree = activite ? dureeActiviteS(activite, maintenant) : 0;
  const resume = useMemo(() => resumeDirect(points, mesures, watts, cadences), [points, mesures, watts, cadences, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const fc = ceintureReliee(capteurs) ? (capteurs.bpm ?? resume.fcActuelle) : null;
  const aPuissance = capteurs.connectes.some((c) => c.types.includes('puissance'));
  const aCadence = capteurs.connectes.some((c) => c.types.some((t) => t !== 'fc'));
  const gps = activite?.gps === true;
  const enKmh = vitesseEnKmh(type);
  const zone = fc != null ? zoneFc(fc) : 0;
  const couleurZone = zone ? COULEURS_ZONES[zone - 1] : p.trait;

  const finir = async () => {
    if (!activite || !userId || enregistre) return;
    setEnregistre(true);
    const debut = new Date(activite.debutMs);
    const l = ligneFin({ type: activite.type, debut, dureeS: dureeActiviteS(activite), points, mesures, watts, cadences, nom: activite.nom || nomParDefaut(nomDuType(activite.type), debut) });
    const r = await creerSortie(userId, l);
    if (r.erreur || !r.data) {
      setEnregistre(false);
      Alert.alert("Impossible d'enregistrer", `${r.erreur ?? 'Erreur inconnue.'}\n\nTon activité est gardée sur le téléphone : réessaie dans un instant.`);
      return;
    }
    const id = r.data.id;
    await arreterGps();
    await deconnecterTous();
    terminerActivite();
    ajoutsChanges();
    router.replace({ pathname: '/seance', params: { id: String(id) } });
  };
  const abandonner = async () => {
    await arreterGps();
    await deconnecterTous();
    terminerActivite();
    router.back();
  };
  const demanderFin = () =>
    Alert.alert('Terminer l\'activité ?', 'Elle sera enregistrée dans ton calendrier avec le parcours et la FC.', [
      { text: 'Continuer', style: 'cancel' },
      { text: 'Abandonner', style: 'destructive', onPress: () => Alert.alert("Abandonner l'activité ?", 'Rien ne sera enregistré.', [{ text: 'Non', style: 'cancel' }, { text: 'Abandonner', style: 'destructive', onPress: () => void abandonner() }]) },
      { text: 'Enregistrer', onPress: () => void finir() },
    ]);

  if (!activite) {
    if (!pret || !userId) return <View style={[styles.page, { backgroundColor: p.fond }]} />;
    return (
      <EcranDepartActivite
        type={type}
        couleur={couleur}
        prevues={prevues}
        onFermer={() => router.back()}
        onCommencer={(nom) => demarrerActivite({ userId, type, gps: avecGpsParDefaut(type), nom })}
      />
    );
  }

  return (
    <View style={[styles.page, { backgroundColor: p.fond, paddingTop: insets.top }]}>
      <View style={styles.haut}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Réduire, l'activité continue" style={({ pressed }) => [styles.reduire, pressed && { opacity: 0.6 }]} hitSlop={6}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 9l6 6 6-6" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconeSport sport={type} taille={18} />
          <Text accessibilityRole="header" numberOfLines={1} style={[typo.titre3, { color: p.texte, flexShrink: 1 }]}>{nomDuType(type)}</Text>
        </View>
      </View>
      <View style={styles.pastilles}>
        <Pastille
          libelle={gps ? 'GPS' : 'GPS éteint'}
          point={gps ? COULEURS_ZONES[2] : undefined}
          onPress={() => reglerGps(!gps)}
          aide={gps ? 'Couper le GPS' : 'Activer le GPS'}
        />
        <Pastille
          libelle={capteurs.connectes.length ? `Capteurs · ${capteurs.connectes.length}` : 'Capteurs'}
          icone="coeur"
          point={capteurs.connectes.length ? p.danger : undefined}
          onPress={() => {
            setFenetreCapteurs(true);
            if (!capteurs.connectes.length) void chercherCapteurs();
          }}
          aide="Connecter des capteurs Bluetooth : ceinture cardio, puissance, cadence"
        />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: espace.e4, paddingBottom: espace.e4, gap: espace.e3, alignItems: 'stretch' }} showsVerticalScrollIndicator={false}>
        {message ? (
          <Pressable onPress={() => setMessage('')} accessibilityRole="button" accessibilityLabel="Fermer le message" style={[styles.message, { backgroundColor: fondCarte(p) }]}>
            <Text style={[typo.petit, { color: p.texte }]}>{message}</Text>
          </Pressable>
        ) : null}

        <View style={styles.chrono} accessible accessibilityLabel={`Durée ${chronoSeance(duree)}${enPause ? ', en pause' : ''}`}>
          <Text style={[typo.micro, { color: couleur, letterSpacing: 1.4 }]}>{enPause ? 'EN PAUSE' : 'DURÉE'}</Text>
          <Text style={[styles.chronoChiffre, { color: p.texte, opacity: enPause ? 0.5 : 1 }]}>{chronoSeance(duree)}</Text>
        </View>

        <View style={styles.anneauZone}>
          <View style={[styles.anneau, { borderColor: couleurZone }]}>
            <Svg width={22} height={22} viewBox="0 0 24 24" accessible={false}><Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={p.danger} /></Svg>
            <Text style={[styles.fcChiffre, { color: fc != null ? p.texte : p.texteMuet }]}>{fc ?? '–'}</Text>
            <Text style={[typo.petit, { color: p.texteDoux }]}>{fc != null ? `bpm · zone ${zone} ${NOMS_ZONES[zone - 1]}` : 'pas de ceinture reliée'}</Text>
          </View>
        </View>

        {aPuissance || aCadence ? (
          <View style={[styles.stats, { backgroundColor: fondCarte(p) }]}>
            {aPuissance ? <Stat etiquette="PUISSANCE" valeur={capteurs.watts == null ? '–' : String(capteurs.watts)} unite="W" /> : null}
            {aPuissance && aCadence ? <View style={[styles.filet, { backgroundColor: p.trait }]} /> : null}
            {aCadence ? <Stat etiquette="CADENCE" valeur={capteurs.cadence == null ? '–' : String(capteurs.cadence)} unite={type === 'Run' ? 'pas/min' : 'tr/min'} /> : null}
          </View>
        ) : null}

        {gps ? (
          <>
            <View style={[styles.stats, { backgroundColor: fondCarte(p) }]}>
              <Stat etiquette="DISTANCE" valeur={distanceTexte(resume.distanceM)} unite="km" />
              <View style={[styles.filet, { backgroundColor: p.trait }]} />
              {enKmh ? (
                <Stat etiquette="VITESSE" valeur={vitesseKmh(resume.distanceM, duree) == null ? '–' : virgule(vitesseKmh(resume.distanceM, duree) ?? 0)} unite="km/h" />
              ) : (
                <Stat etiquette="ALLURE" valeur={allureTexte(allureSParKm(resume.distanceM, duree))} unite="min/km" />
              )}
              <View style={[styles.filet, { backgroundColor: p.trait }]} />
              <Stat etiquette="D+" valeur={String(resume.denivele)} unite="m" />
            </View>
            <CarteDirect points={points} couleur={couleur} hauteur={240} repli={<Trace points={points} couleur={couleur} />} />
          </>
        ) : null}
      </ScrollView>

      <View style={[styles.bas, { paddingBottom: Math.max(insets.bottom, espace.e3) }]}>
        <View style={{ flex: 1 }}>
          <Pressable
            onPress={() => (enPause ? reprendreActivite() : mettreEnPauseActivite())}
            accessibilityRole="button"
            accessibilityLabel={enPause ? "Reprendre l'activité" : "Mettre l'activité en pause"}
            style={({ pressed }) => [styles.pause, { borderColor: p.traitFort, backgroundColor: fondCarte(p), opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={[typo.corpsFort, { color: p.texte }]}>{enPause ? 'Reprendre' : 'Pause'}</Text>
          </Pressable>
        </View>
        <View style={{ flex: 1.3 }}>
          <BoutonNatif libelle="Terminer" accessibilityLabel="Terminer l'activité" taille="grand" teinte={couleur} onPress={demanderFin} enCours={enregistre} />
        </View>
      </View>

      <Modal visible={fenetreCapteurs} transparent animationType="slide" onRequestClose={() => { arreterRecherche(); setFenetreCapteurs(false); }}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => { arreterRecherche(); setFenetreCapteurs(false); }} accessibilityRole="button" accessibilityLabel="Fermer" />
        <View style={[styles.feuille, { backgroundColor: p.surface, paddingBottom: Math.max(insets.bottom, espace.e4) }]} accessibilityViewIsModal>
          <Text style={[typo.titre3, { color: p.texte }]}>Capteurs Bluetooth</Text>
          <PanneauCapteurs couleur={couleur} />
        </View>
      </Modal>
    </View>
  );
}

function Pastille({ libelle, point, onPress, aide, icone }: { libelle: string; point?: string; onPress: () => void; aide: string; icone?: 'coeur' }) {
  const p = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${libelle}. ${aide}`} hitSlop={6} style={({ pressed }) => [styles.pastille, { backgroundColor: p.surface2, borderColor: point ? 'transparent' : p.traitFort, opacity: pressed ? 0.7 : 1 }]}>
      {point ? <View style={[styles.point, { backgroundColor: point }]} /> : null}
      {icone === 'coeur' && !point ? <Svg width={13} height={13} viewBox="0 0 24 24" accessible={false}><Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={p.texteDoux} /></Svg> : null}
      <Text style={[typo.micro, { color: p.texte }]}>{libelle}</Text>
    </Pressable>
  );
}

function Stat({ etiquette, valeur, unite }: { etiquette: string; valeur: string; unite: string }) {
  const p = usePalette();
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${etiquette.toLowerCase()} ${valeur} ${unite}`}>
      <Text style={[typo.micro, { color: p.texteDoux, letterSpacing: 1.2 }]}>{etiquette}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.statChiffre, { color: p.texte }]}>{valeur}</Text>
      <Text style={[typo.petit, { color: p.texteDoux }]}>{unite}</Text>
    </View>
  );
}

const LARGEUR_TRACE = 340;
const HAUTEUR_TRACE = 130;

/** Repli quand la carte native n'est pas là (app pas recompilée) : la trace du parcours dessinée à l'échelle dans un cadre, sans fond de carte. */
function Trace({ points, couleur }: { points: PointGps[]; couleur: string }) {
  const p = usePalette();
  const chemin = useMemo(() => {
    if (points.length < 2) return null;
    // Un point toutes les ~20 pour garder le dessin léger ; le dernier point est toujours gardé
    const pas = Math.max(1, Math.floor(points.length / 300));
    const gardes = points.filter((_, i) => i % pas === 0 || i === points.length - 1);
    const lat0 = gardes.reduce((s, q) => s + q.lat, 0) / gardes.length;
    const k = Math.cos((lat0 * Math.PI) / 180); // un degré de longitude est plus court que de latitude
    const xs = gardes.map((q) => q.lon * k);
    const ys = gardes.map((q) => -q.lat);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const etendue = Math.max(maxX - minX, maxY - minY, 1e-6);
    const echelle = Math.min((LARGEUR_TRACE - 24) / etendue, (HAUTEUR_TRACE - 24) / etendue);
    const dx = (LARGEUR_TRACE - (maxX - minX) * echelle) / 2;
    const dy = (HAUTEUR_TRACE - (maxY - minY) * echelle) / 2;
    const pts = gardes.map((_, i) => [dx + (xs[i] - minX) * echelle, dy + (ys[i] - minY) * echelle] as const);
    return { d: 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L'), fin: pts[pts.length - 1] };
  }, [points]);
  return (
    <View style={[styles.trace, { backgroundColor: fondCarte(p) }]} accessible accessibilityLabel="Trace du parcours">
      {chemin ? (
        <Svg width={LARGEUR_TRACE} height={HAUTEUR_TRACE} viewBox={`0 0 ${LARGEUR_TRACE} ${HAUTEUR_TRACE}`} accessible={false}>
          <Path d={chemin.d} stroke={couleur} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Circle cx={chemin.fin[0]} cy={chemin.fin[1]} r={7} fill={couleur} stroke={p.fond} strokeWidth={3} />
        </Svg>
      ) : (
        <Text style={[typo.petit, { color: p.texteDoux }]}>Le parcours se dessine dès que le GPS capte ta position.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  haut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, paddingHorizontal: espace.e2, paddingVertical: espace.e2 },
  pastilles: { flexDirection: 'row', gap: espace.e2, paddingHorizontal: espace.e4, paddingBottom: espace.e2 },
  reduire: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pastille: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 16, borderWidth: 1.5 },
  point: { width: 8, height: 8, borderRadius: 4 },
  message: { borderRadius: rayon.bloc, padding: espace.e3 },
  chrono: { alignItems: 'center', paddingTop: espace.e2 },
  chronoChiffre: { fontFamily: police.titre800, fontSize: 44, lineHeight: 50, letterSpacing: -1, fontVariant: ['tabular-nums'] },
  anneauZone: { alignItems: 'center', paddingVertical: espace.e3 },
  anneau: { width: 190, height: 190, borderRadius: 95, borderWidth: 11, alignItems: 'center', justifyContent: 'center' },
  fcChiffre: { fontFamily: police.titre800, fontSize: 60, lineHeight: 66, fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', alignItems: 'center', borderRadius: rayon.bloc, paddingVertical: espace.e2 },
  stat: { flex: 1, alignItems: 'center', paddingHorizontal: 4, paddingVertical: espace.e2 },
  statChiffre: { fontFamily: police.titre800, fontSize: 28, lineHeight: 32, fontVariant: ['tabular-nums'] },
  filet: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  trace: { height: HAUTEUR_TRACE + 0, borderRadius: rayon.bloc, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: espace.e3 },
  bas: { flexDirection: 'row', gap: espace.e3, paddingHorizontal: espace.e4, paddingTop: espace.e3 },
  pause: { minHeight: 56, borderRadius: 28, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  feuille: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: espace.e4, gap: espace.e3 },
});
