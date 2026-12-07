import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Animated, Modal, type StyleProp, type ViewStyle, type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BoutonAjoutActivite } from '@/components/menus/BoutonAjoutActivite';
import { BoutonReglages } from '@/components/ui/BoutonReglages';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDecalageBandeau } from '@/components/ui/BandeauSeance';
import { basculerSport } from '@/data/accueil/menu';
import { definirSelection, useMenu } from '@/stores/menu';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { avecAlpha, clair, rayon } from '@/theme/couleurs';
import { couleurSport, SPORTS, type CleSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import Svg, { Circle } from 'react-native-svg';
import { partsAnneau } from '@/data/outils/anneau';

// La barre du haut, fixe : à gauche le menu des sports (un bouton rond, avec une pastille de couleur sur l'anneau par sport coché), au centre le nom de l'écran,
// à droite le rond de profil (Paramètres). Les cinq entrées (Course, Vélo, Natation, Musculation, Autres) sont fixes : plus de « + ».
// Le menu s'ouvre sous la barre : une case par sport, on en coche un ou plusieurs (course et vélo, par exemple), puis « Appliquer ».
// Rien de coché = « Tous ». Le choix est un filtre global : il reste quand on change d'écran.
// La barre est posée tout en haut de l'écran : elle réserve elle-même la place de l'heure et de l'encoche.
// `gauche` : un bouton à poser à la place du menu des sports (Santé y met son check-in, le filtre par sport n'y a pas de sens).
const CIRCONFERENCE = 2 * Math.PI * 18; // l'anneau mesure 38 pt, trait centré à 18 pt du milieu

const VERRE = isLiquidGlassAvailable();
const HAUT_RANGEE = 44;
const OPACITE_VERRE = 0.4; // le verre est volontairement discret : celui de l'en-tête natif des Paramètres se remarque à peine
const DISTANCE_FONDU = 24; // le flou passe de 0 à 100 % sur 24 pt de défilement
const TRANCHES = 10; // le fondu sous la rangée : 10 tranches de 4 pt, de plus en plus transparentes
const HAUT_TRANCHE = 4; // puis un fondu de cette hauteur l'estompe

/**
 * La hauteur que le contenu doit laisser libre en haut quand la barre flotte au-dessus de lui (`flotte`) : barre d'état (sauf `sansEncoche`), bandeau de séance éventuel et rangée de 44 pt.
 * `sansEncoche` : pour un défilement sous l'encoche en `contentInsetAdjustmentBehavior="automatic"`, qui ajoute déjà tout seul la place de la barre d'état.
 */
function Voile({ verre, fond, clair: modeClair, opacite, style }: { verre: boolean; fond: string; clair: boolean; opacite: number; style: StyleProp<ViewStyle> }) {
  return verre ? (
    <GlassView glassEffectStyle="regular" colorScheme={modeClair ? 'light' : 'dark'} pointerEvents="none" style={[style, { opacity: opacite }]} />
  ) : (
    <View pointerEvents="none" style={[style, { backgroundColor: avecAlpha(fond, 0.5 * (opacite / OPACITE_VERRE)) }]} />
  );
}

export function useHautBarreSports(sansEncoche = false): number {
  const haut = useSafeAreaInsets().top;
  return (sansEncoche ? 0 : haut) + useDecalageBandeau() + HAUT_RANGEE;
}

/**
 * Comme l'en-tête natif des pages poussées : le fond de verre n'apparaît que lorsque du contenu passe sous la barre.
 * Retourne `sous` (à passer à `<BarreSports sous>`) et `onScroll` (à poser sur le défilement).
 * `automatique` : le défilement est en `contentInsetAdjustmentBehavior="automatic"` : au repos, iOS le place à -(hauteur de la barre d'état), pas à 0.
 */
export function useFlouSousBarre(automatique = false) {
  const haut = useSafeAreaInsets().top;
  const progres = useRef(new Animated.Value(0)).current; // 0 = pas de flou, 1 = plein flou
  const repos = automatique ? -haut : 0;
  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y - repos;
      progres.setValue(Math.min(1, Math.max(0, y / DISTANCE_FONDU))); // le flou apparaît progressivement pendant les premiers points de défilement
    },
    [repos, progres],
  );
  return { progres, onScroll };
}

export function BarreSports({ titre, gauche, flotte = false, progres }: { titre: string; gauche?: ReactNode; flotte?: boolean; progres?: Animated.Value }) {
  const p = usePalette();
  const haut = useSafeAreaInsets().top + useDecalageBandeau(); // + le bandeau « Séance en cours » s'il est affiché (il flotte au-dessus)
  const { familles, selection, filtre } = useMenu();
  const [menuOuvert, setMenuOuvert] = useState(false);
  // Les cases cochées dans le menu ouvert : une copie de travail, appliquée seulement par « Appliquer »
  const [brouillon, setBrouillon] = useState<string[]>([]);
  const sansSport = !familles.length;

  const nom = (f: string) => SPORTS[f as CleSport]?.nom ?? SPORTS.autre.nom;
  const resume = selection.length ? selection.map(nom).join(', ') : 'Tous les sports';

  const ouvrirMenu = () => {
    setBrouillon(selection);
    setMenuOuvert(true);
  };
  const appliquer = () => {
    definirSelection(brouillon);
    setMenuOuvert(false);
  };

  return (
    <View style={[styles.barre, flotte ? styles.flotte : null, { paddingTop: haut }]}>
      {/* Barre flottante : le contenu défile dessous, on le voit flouté à travers un fond de verre (iOS 26), ou estompé ailleurs */}
      {flotte ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, progres ? { opacity: progres } : null]}>
          {/* Comme l'en-tête natif : le flou couvre la rangée, puis s'estompe en douceur dessous (des tranches de plus en plus transparentes) */}
          <Voile verre={VERRE} fond={p.fond} clair={p.fond === clair.fond} opacite={OPACITE_VERRE} style={[StyleSheet.absoluteFill]} />
          {Array.from({ length: TRANCHES }, (_, i) => (
            <Voile
              key={i}
              verre={VERRE}
              fond={p.fond}
              clair={p.fond === clair.fond}
              opacite={OPACITE_VERRE * (1 - (i + 1) / (TRANCHES + 1))}
              style={{ position: 'absolute', left: 0, right: 0, bottom: -(i + 1) * HAUT_TRANCHE, height: HAUT_TRANCHE + 0.5 }}
            />
          ))}
        </Animated.View>
      ) : null}
      <View style={styles.rangee}>
        {/* Le titre est centré sur l'écran, quelle que soit la largeur du déclencheur à gauche et des boutons à droite */}
        <View pointerEvents="none" style={styles.centre}>
          <Text accessibilityRole="header" numberOfLines={1} style={[styles.titre, { color: p.texte }]}>
            {titre}
          </Text>
        </View>
        <View style={styles.gauche}>
          {gauche !== undefined ? gauche : sansSport ? null : (
            <Pressable
              onPress={ouvrirMenu}
              accessibilityRole="button"
              accessibilityLabel={`Sports : ${resume}. Changer`}
              accessibilityState={{ expanded: menuOuvert }}
              style={({ pressed }) => [styles.declencheur, { opacity: pressed ? 0.7 : 1 }]}
            >
              {/* Un anneau coupé en parts égales, une par sport actif, chacune de la couleur du sport (maquette 4 du 7 déc.) ;
                  sur « Tous », le contour neutre, exactement comme le rond de profil. Le symbole du filtre au centre. */}
              <View style={[styles.anneau, { backgroundColor: p.surface2, borderColor: selection.length ? 'transparent' : p.traitFort }]}>
                <View style={styles.filtre}>
                  <View style={[styles.trait, { width: 18, backgroundColor: p.texteDoux }]} />
                  <View style={[styles.trait, { width: 12, backgroundColor: p.texteDoux }]} />
                  <View style={[styles.trait, { width: 6, backgroundColor: p.texteDoux }]} />
                </View>
              </View>
              {selection.length ? (
                <Svg width={38} height={38} viewBox="0 0 38 38" style={{ position: 'absolute', left: 2, top: 2 }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  {partsAnneau(selection.length).map((part, i) => (
                    <Circle
                      key={selection[i]}
                      cx={19}
                      cy={19}
                      r={18}
                      fill="none"
                      stroke={couleurSport(p, selection[i])}
                      strokeWidth={2.5}
                      strokeDasharray={`${(part.longueur / 360) * CIRCONFERENCE} ${CIRCONFERENCE}`}
                      transform={`rotate(${part.depart} 19 19)`}
                    />
                  ))}
                </Svg>
              ) : null}
            </Pressable>
          )}
        </View>
        <View style={styles.droite}>
          <BoutonAjoutActivite haut={haut} />
          <BoutonReglages />
        </View>
      </View>

      {/* Le menu des sports : toucher à côté le ferme sans rien changer */}
      <Modal visible={menuOuvert} transparent animationType="fade" onRequestClose={() => setMenuOuvert(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuOuvert(false)} accessibilityLabel="Fermer le menu des sports" accessibilityRole="button" />
        <View accessibilityViewIsModal style={[styles.panneau, { top: haut + 40, backgroundColor: p.surface, borderColor: p.traitFort }]}>
          <ScrollView contentContainerStyle={{ padding: 6 }} showsVerticalScrollIndicator={false} bounces={false}>
            <Ligne nom="Tous les sports" couleur={p.sportNeutre} coche={brouillon.length === 0} onPress={() => setBrouillon([])} role="radio" />
            {familles.map((f) => (
              <Ligne key={f} nom={nom(f)} couleur={couleurSport(p, f)} coche={brouillon.includes(f)} onPress={() => setBrouillon((b) => {
                  const suite = basculerSport(b, f);
                  // Tous les sports cochés d'un coup : on bascule direct sur « Tous les sports »
                  return suite.length >= familles.length ? [] : suite;
                })} role="checkbox" />
            ))}
          </ScrollView>
          <Pressable
            onPress={appliquer}
            accessibilityRole="button"
            style={({ pressed }) => [styles.appliquer, { backgroundColor: p.texte, opacity: pressed ? 0.8 : 1 }]}
          >
            <Text style={[typo.corpsFort, { color: p.fond }]}>
              {brouillon.length === 0 ? 'Tous les sports' : brouillon.length === 1 ? 'Appliquer (1 sport)' : `Appliquer (${brouillon.length} sports)`}
            </Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

// Une ligne du menu : le point du sport, son nom et une case (ou un rond pour « Tous »). 48 pt de haut.
function Ligne({ nom, couleur, coche, onPress, role }: { nom: string; couleur: string; coche: boolean; onPress: () => void; role: 'checkbox' | 'radio' }) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={role === 'radio' ? { selected: coche } : { checked: coche }}
      accessibilityLabel={nom}
      style={({ pressed }) => [styles.ligne, (pressed || coche) && { backgroundColor: p.surface2 }]}
    >
      <View style={[styles.point, { backgroundColor: couleur }]} />
      <Text numberOfLines={1} style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>
        {nom}
      </Text>
      <View style={[role === 'radio' ? styles.rond : styles.case, { borderColor: coche ? couleur : p.contourChamp, backgroundColor: coche ? couleur : 'transparent' }]}>
        {coche ? <Text style={{ color: p.encreSurCouleur, fontSize: 12, lineHeight: 14, fontFamily: police.titre700 }}>✓</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  barre: {},
  flotte: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 },
  rangee: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 14 },
  centre: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  titre: { fontFamily: police.titre700, fontSize: 17, lineHeight: 22, letterSpacing: -0.2, maxWidth: '40%' },
  gauche: { flexShrink: 1, flexDirection: 'row', alignItems: 'center' },
  droite: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  // Le bouton rond : 42 pt de cible tactile, un anneau de 38 pt dedans (les pastilles de sport se posent sur l'anneau)
  declencheur: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  anneau: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  filtre: { alignItems: 'center', gap: 4 },
  trait: { height: 3, borderRadius: 2 },
  point: { width: 10, height: 10, borderRadius: 5 },
  panneau: { position: 'absolute', left: 12, width: 260, maxHeight: '70%', borderWidth: 1, borderRadius: rayon.bloc, overflow: 'hidden' },
  ligne: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: 14 },
  case: { width: 22, height: 22, borderWidth: 1.5, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  rond: { width: 22, height: 22, borderWidth: 1.5, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  appliquer: { minHeight: 48, margin: 8, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
