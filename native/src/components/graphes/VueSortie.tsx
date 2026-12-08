import { useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CarteTrace } from '@/components/graphes/CarteTrace';
import { EnteteFlottante, HAUT_ENTETE } from '@/components/graphes/EnteteFlottante';
import { FondSport } from '@/components/graphes/FondSport';
import { ProfilCurseur } from '@/components/graphes/ProfilCurseur';
import { IconeSport } from '@/components/ui/IconeSport';
import type { PointCarte, RegionCarte } from '@/data/calendrier/apercu-import';
import { longueurKm, pointAuFraction } from '@/data/outils/trace';
import { espace, rayon, sombre } from '@/theme/couleurs';
import { texteDeCouleur } from '@/theme/contraste';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'écran d'une sortie réalisée (maquette 3 « Pages qu'on balaie ») : la carte en plein fond (ou, sans GPS, une carte avec le chiffre principal),
// le retour, le titre et le crayon flottants, et une feuille en bas avec les trois chiffres clés et le profil d'altitude. Balayer vers la gauche ouvre la page 2 (toutes les données en chiffres), puis la page 3 (les courbes et les zones).
// Sur le profil, on glisse le doigt sur la courbe : un point suit sur la carte (et le balayage des pages est suspendu).
// Les pastilles de pagination sont volantes : elles s'effacent au toucher d'une page et reviennent quand la page glisse ; elles se touchent aussi.
interface ParcoursSortie {
  trace: PointCarte[];
  region: RegionCarte | null;
  profil: number[];
  altitudeMin: number | null;
  altitudeMax: number | null;
}

interface Props {
  /** La carte et le profil ; null sans GPS (ou tant qu'ils ne sont pas là). */
  parcours: ParcoursSortie | null;
  /** La carte est en cours de chargement (une sortie Strava la demande à Strava). */
  chargementCarte?: boolean;
  /** La distance enregistrée sur la sortie, pour l'axe quand la trace n'a pas sa propre longueur. */
  km: number | null;
  couleur: string;
  /** Clé de sport, pour la couleur de la carte sans GPS. */
  sport: string;
  titre: string;
  /** La date et l'heure, en petit au-dessus des chiffres (« MER 4 NOV · 20:19 »), après l'icône et le nom du sport. */
  date?: string;
  /** Le nom du sport (« Course à pied »), écrit après l'icône dans la couleur du sport. */
  nomSport?: string;
  /** Les trois chiffres clés de la première page. */
  chiffres: ReactNode;
  /** Contenu de la première page à la place de la carte (le mannequin de la muscu) : il remplit la place libre, avec le sport, la date et les chiffres en bas. */
  contenuPrincipal?: ReactNode;
  /** Sans carte : à la place de la silhouette du sport, un contenu héros dans la zone libre du haut (le profil des blocs d'une séance prévue). */
  heros?: ReactNode;
  /** La seconde page, sans carte : toutes les infos de la sortie (on y va en balayant vers la gauche). */
  pageDetails: (onGlisse: (actif: boolean) => void) => ReactNode;
  /** La page 4 : la comparaison avec tes sorties proches et le mot du coach. Absente quand il n'y a rien à dire (la sortie n'a que trois pages). */
  pageCoach?: ReactNode;
  /** Les courbes de la page 3, fixes dans la zone du haut (entre la date et les pastilles) : reçoit la hauteur libre. Absent sans courbes. */
  /** Les répartitions par zones, en tête du contenu qui défile sous les pastilles. */
  repartitions?: ReactNode;
  /** Les tours, sous les répartitions de la page 3. */
  tours?: (onGlisse: (actif: boolean) => void) => ReactNode;
  graphesHaut?: (hauteur: number, onGlisse: (actif: boolean) => void) => ReactNode;
  /** Une séance prévue avec blocs et GPX : la carte et le profil du parcours ont leur propre page (après les infos), la page 1 garde le graphique des blocs. */
  carteEnPage?: ParcoursSortie | null;
  /** Faux quand il n'y a ni courbes, ni zones, ni tours : la page 3 n'existe pas (sinon elle serait vide). */
  avecPageCourbes?: boolean;
  /** Du contenu en tête de la page 3 (la muscu y met « Effort, Cœur, Énergie… », les notes et la suppression) : la page 3 existe alors même sans courbes. */
  tableau?: ReactNode;
  /** Le nom de la page 3 dans les pastilles (« Courbes » par défaut). */
  nomPageCourbes?: string;
  /** Le nom de la dernière page dans les pastilles (« Comparaison et coach » par défaut ; « Notes » pour une séance prévue). */
  nomPageCoach?: string;
  onModifier?: () => void;
}

const HAUTEUR_PROFIL = 166; // la hauteur du profil (courbe et repères de distance)
const HAUT_PASTILLES = 36; // la place gardée en bas des pages pour que les pastilles volantes ne cachent rien

export function VueSortie({ parcours, chargementCarte, km, couleur, sport, titre, date, nomSport, chiffres, contenuPrincipal, heros, pageDetails, pageCoach, graphesHaut, repartitions, tours, avecPageCourbes = true, tableau, nomPageCourbes = 'Courbes', carteEnPage = null, nomPageCoach = 'Comparaison et coach', onModifier }: Props) {
  const p = usePalette();
  const NOMS_PAGES = ['Carte et profil', 'Toutes les infos', ...(carteEnPage ? ['Carte du parcours'] : []), ...(avecPageCourbes || tableau ? [nomPageCourbes] : []), ...(pageCoach ? [nomPageCoach] : [])];
  const { top: haut, bottom: bas } = useSafeAreaInsets();
  const { width: largeur, height: hauteur } = useWindowDimensions();
  const avecCarte = !!parcours?.region && parcours.trace.length > 1;
  const avecProfil = !!parcours && parcours.profil.length > 1 && parcours.altitudeMin != null && parcours.altitudeMax != null;

  const [feuille, setFeuille] = useState(0);
  const [fraction, setFraction] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [fractionCarte, setFractionCarte] = useState<number | null>(null); // le curseur de la page carte (séance prévue)
  const [surCourbe, setSurCourbe] = useState(false); // le doigt est sur la courbe : on suspend le balayage des pages, sinon il emporterait la page avec lui
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  // Les pastilles volantes : visibles à l'arrivée, elles s'effacent dès qu'on touche une page et reviennent quand la page glisse (balayage ou toucher d'une pastille)
  const [pastillesActives, setPastillesActives] = useState(true);
  const opacitePastilles = useRef(new Animated.Value(1)).current;
  const dernierX = useRef(0);
  const reglerPastilles = (visibles: boolean) => {
    setPastillesActives(visibles);
    Animated.timing(opacitePastilles, { toValue: visibles ? 1 : 0, duration: visibles ? 180 : 120, useNativeDriver: true }).start();
  };
  // L'axe va jusqu'à la distance de la sortie (celle de la tuile) : le bout du profil et « Distance » disent la même chose. La longueur mesurée sur la trace simplifiée ne sert que sans distance.
  const kmTrace = useMemo(() => (parcours ? longueurKm(parcours.trace) : 0), [parcours]);
  // Le point du curseur n'a de sens que sur la page 1
  const curseur = useMemo(() => (index === 0 && fraction != null && parcours ? pointAuFraction(parcours.trace, fraction) : null), [parcours, fraction, index]);
  // La trace doit rester entière dans la zone libre (sous l'en-tête, au-dessus de la feuille) : la carte la cadre avec ces marges
  const marges = useMemo(() => ({ haut: haut + HAUT_ENTETE, bas: feuille }), [haut, feuille]);
  // Les courbes de la page 3 : une hauteur confortable, la page défile si l'écran est petit
  // Sans répartitions dessous, les courbes prennent toute la place libre de l'écran ; avec, elles restent à une hauteur confortable et la page défile
  const placeLibre = hauteur - (haut + HAUT_ENTETE + espace.e2) - 24 - espace.e3 - (bas + espace.e5 + HAUT_PASTILLES) + espace.e2;
  const hautCourbes = repartitions ? Math.min(380, Math.max(300, Math.round(hauteur * 0.42))) : Math.min(560, Math.max(300, Math.round(placeLibre)));

  const aller = (i: number) => {
    setSurCourbe(false); // par sécurité : un doigt levé ailleurs ne doit pas laisser le défilement des pages bloqué
    defilement.current?.scrollTo({ x: i * largeur, animated: true });
  };
  // Pendant le glissement : la pastille active suit la page, et les pastilles reviennent
  const surDefilement = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const i = Math.round(x / largeur);
    setIndex((avant) => (avant === i ? avant : i));
    if (Math.abs(x - dernierX.current) > 1) reglerPastillesSiCache();
    dernierX.current = x;
  };
  const reglerPastillesSiCache = () => {
    if (!pastillesActivesRef.current) reglerPastilles(true);
  };
  const pastillesActivesRef = useRef(true);
  pastillesActivesRef.current = pastillesActives;
  const pastilles = (
    <Animated.View pointerEvents={pastillesActives ? 'box-none' : 'none'} style={[styles.volantes, { bottom: bas + 10, opacity: opacitePastilles }]}>
      <View accessible={false} style={[styles.pastilles, { backgroundColor: p.fond + 'e6', borderColor: p.trait }]}>
        {NOMS_PAGES.map((nom, i) => (
          <Pressable
            key={nom}
            onPress={() => aller(i)}
            hitSlop={{ top: 14, bottom: 14, left: 6, right: 6 }}
            accessibilityRole="button"
            accessibilityLabel={`${nom}, page ${i + 1} sur ${NOMS_PAGES.length}`}
            accessibilityState={{ selected: i === index }}
            style={[styles.pastille, i === index ? { width: 22, backgroundColor: p.texte } : { backgroundColor: p.traitFort }]}
          />
        ))}
      </View>
    </Animated.View>
  );

  const ligneDate = date ? (
    <View accessible accessibilityLabel={`${nomSport ?? ''} ${date}`.trim()} style={styles.ligneDate}>
      <View style={styles.gaucheDate}>
        <IconeSport sport={sport} taille={16} />
        {/* Le nom du sport dans sa couleur ; en thème clair la même teinte, assombrie juste ce qu'il faut pour rester lisible en petit texte (voir IDENTITE.md) */}
        {nomSport ? <Text style={[typo.petit, { color: p.fond === sombre.fond ? couleur : texteDeCouleur(couleur, p.fond) }]}>{nomSport}</Text> : null}
      </View>
      <Text style={[typo.micro, { color: p.texte, letterSpacing: 1.2 }]}>{date}</Text>
    </View>
  ) : null;
  const pageDefilante = { paddingTop: haut + HAUT_ENTETE + espace.e2, paddingHorizontal: espace.e4, paddingBottom: bas + espace.e5 + HAUT_PASTILLES, gap: espace.e3 };
  const bandeEntete = <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: haut + HAUT_ENTETE, backgroundColor: p.fond }} />;

  return (
    // Un toucher sur n'importe quelle page efface les pastilles ; elles reviennent quand la page glisse
    <View style={styles.page} onTouchStart={() => pastillesActivesRef.current && reglerPastilles(false)}>
      {/* bounces désactivé : sur la page 1, le balayage vers la droite part au bord gauche de l'écran (retour), pas dans ce défilement */}
      <ScrollView
        ref={defilement}
        horizontal
        pagingEnabled
        bounces={false}
        scrollEnabled={!surCourbe}
        showsHorizontalScrollIndicator={false}
        onScroll={surDefilement}
        // Fin du glissement : les pastilles reviennent toujours (un balayage rapide pouvait les laisser cachées)
        onMomentumScrollEnd={() => reglerPastilles(true)}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        <View style={{ width: largeur, height: hauteur }}>
          {contenuPrincipal ? (
            // Page 1 sans carte (la muscu) : le contenu prend toute la place libre en haut, puis le sport et la date, puis les chiffres tout en bas
            <View style={[StyleSheet.absoluteFill, { backgroundColor: p.fond, paddingTop: haut + HAUT_ENTETE + espace.e2, paddingHorizontal: espace.e4, paddingBottom: bas + espace.e3 + HAUT_PASTILLES, gap: espace.e3 }]}>
              <View style={{ flex: 1, minHeight: 0 }}>{contenuPrincipal}</View>
              <View style={{ gap: espace.e2 }}>
                {ligneDate}
                {chiffres}
              </View>
            </View>
          ) : <>
          {avecCarte && parcours && parcours.region ? (
            <CarteTrace plein trace={parcours.trace} region={parcours.region} couleur={couleur} curseur={curseur} marges={marges} distanceKm={km} />
          ) : (
            <>
              {/* Sans carte : le héros s'il y en a un (profil des blocs), sinon la silhouette du sport, dans la zone libre au-dessus de la feuille */}
              {heros ? (
                <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: marges.haut, bottom: marges.bas, paddingHorizontal: espace.e4, paddingVertical: espace.e3 }}>
                  {heros}
                </View>
              ) : (
                <FondSport sport={sport} couleur={couleur} marges={marges} />
              )}
              {chargementCarte ? (
                <View accessible accessibilityLabel="Chargement de la carte" style={[styles.attente, styles.sansCarte, { paddingTop: haut + HAUT_ENTETE + espace.e2 }]}>
                  <ActivityIndicator color={p.texteDoux} />
                  <Text style={[typo.petit, { color: p.texteDoux }]}>Chargement de la carte…</Text>
                </View>
              ) : null}
            </>
          )}

          <View onLayout={(e: LayoutChangeEvent) => setFeuille(e.nativeEvent.layout.height)} style={[styles.feuille, { backgroundColor: p.fond, borderColor: p.trait, paddingBottom: bas + espace.e3 + HAUT_PASTILLES }]}>
            {ligneDate}
            {chiffres}
            {avecProfil && parcours && parcours.altitudeMin != null && parcours.altitudeMax != null ? (
              <View style={{ height: HAUTEUR_PROFIL }}>
                <ProfilCurseur profil={parcours.profil} min={parcours.altitudeMin} max={parcours.altitudeMax} km={km != null && km > 0 ? km : kmTrace} couleur={couleur} hauteur={140} onChange={setFraction} onGlisse={setSurCourbe} />
              </View>
            ) : null}
          </View>
          </>}
        </View>

        {/* Page 2 : toutes les données en chiffres */}
        <View style={{ width: largeur, height: hauteur, backgroundColor: p.fond }}>
          <ScrollView contentContainerStyle={pageDefilante} showsVerticalScrollIndicator={false}>
            {ligneDate}
            {pageDetails(setSurCourbe)}
          </ScrollView>
          {bandeEntete}
        </View>

        {carteEnPage && carteEnPage.region ? (
          <View style={{ width: largeur, height: hauteur, backgroundColor: p.fond }}>
            <CarteTrace plein trace={carteEnPage.trace} region={carteEnPage.region} couleur={couleur} distanceKm={km} curseur={fractionCarte != null ? pointAuFraction(carteEnPage.trace, fractionCarte) : null} marges={{ haut: haut + HAUT_ENTETE, bas: HAUTEUR_PROFIL + espace.e4 + bas + HAUT_PASTILLES + espace.e4 }} />
            {carteEnPage.altitudeMin != null && carteEnPage.altitudeMax != null && carteEnPage.profil.length > 1 ? (
              <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: espace.e4, paddingHorizontal: espace.e4, paddingBottom: bas + HAUT_PASTILLES, height: HAUTEUR_PROFIL + espace.e4 + bas + HAUT_PASTILLES, backgroundColor: p.fond, borderTopLeftRadius: rayon.bloc, borderTopRightRadius: rayon.bloc, borderTopWidth: 1, borderColor: p.trait }}>
                <ProfilCurseur profil={carteEnPage.profil} min={carteEnPage.altitudeMin} max={carteEnPage.altitudeMax} km={km != null && km > 0 ? km : longueurKm(carteEnPage.trace)} couleur={couleur} hauteur={140} onChange={setFractionCarte} onGlisse={setSurCourbe} />
              </View>
            ) : null}
          </View>
        ) : null}

        {avecPageCourbes || tableau ? (
          <>
        {/* Page 3 : les courbes et les répartitions par zones */}
        <View style={{ width: largeur, height: hauteur, backgroundColor: p.fond }}>
          <ScrollView contentContainerStyle={pageDefilante} showsVerticalScrollIndicator={false}>
            {ligneDate}
            {tableau}
            {graphesHaut ? <View style={{ marginTop: -espace.e2 }}>{graphesHaut(hautCourbes, setSurCourbe)}</View> : null}
            {repartitions}
            {tours ? tours(setSurCourbe) : null}
          </ScrollView>
          {/* Sous l'en-tête flottant : un fond plein, pour que le contenu qui défile ne passe pas sous le titre */}
          {bandeEntete}
        </View>
          </>
        ) : null}

        {/* Page 4 : la comparaison avec tes sorties proches et le mot du coach */}
        {pageCoach ? (
          <View style={{ width: largeur, height: hauteur, backgroundColor: p.fond }}>
            <ScrollView contentContainerStyle={pageDefilante} showsVerticalScrollIndicator={false}>
              {ligneDate}
              {pageCoach}
            </ScrollView>
            {bandeEntete}
          </View>
        ) : null}
      </ScrollView>

      {pastilles}

      <EnteteFlottante titre={titre} onModifier={onModifier} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  sansCarte: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: espace.e4 },
  ligneDate: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  gaucheDate: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  attente: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  feuille: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: rayon.bloc, borderTopRightRadius: rayon.bloc, borderTopWidth: 1, paddingTop: espace.e4, paddingHorizontal: espace.e4, gap: espace.e2 },
  volantes: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  pastilles: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 24, paddingHorizontal: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  pastille: { width: 8, height: 8, borderRadius: 4 },
});
