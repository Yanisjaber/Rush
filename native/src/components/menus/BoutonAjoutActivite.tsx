import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useAuth } from '@/stores/auth';
import { useActiviteEnCours } from '@/stores/enregistrement-activite';
import { useSeanceEnCours } from '@/stores/seance-en-cours';
import { couleurSport } from '@/theme/sports';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le « + » de la barre du haut : enregistrer une activité, d'où qu'on soit dans l'app. Il ouvre un éventail : un rond de la couleur de chaque sport
// jaillit du bouton et se range en arc, avec son nom dessous. La muscu s'enregistre en direct (l'enregistreur) ; les autres sports ouvrent la saisie
// à la main avec le sport déjà choisi. Plus tard, la course et le vélo pourront s'enregistrer en direct (chrono et GPS) : seule leur cible changera.
interface Sport {
  nom: string;
  /** Famille de l'app (pour la couleur) ou type de sport quand il n'a pas de famille. */
  couleur: string;
  /** Le type de sport de la saisie à la main ; absent = la muscu en direct. */
  type?: string;
  /** Le pictogramme, dessiné sur une grille de 24 (trait). */
  glyphe: string;
}

const SPORTS_MENU: Sport[] = [
  { nom: 'Autres', couleur: 'autre', type: 'Other', glyphe: 'M5 12h.01M12 12h.01M19 12h.01' },
  { nom: 'Ski', couleur: 'NordicSki', type: 'NordicSki', glyphe: 'M3 18l18-5M5 12l4-4 3 3 4-5M16.5 4.5a1.6 1.6 0 1 0 0-3.2' },
  { nom: 'Vélo', couleur: 'velo', type: 'Ride', glyphe: 'M6 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM6 13.5l4-6h5l3 6M10 7.5l2 6' },
  { nom: 'Course', couleur: 'course', type: 'Run', glyphe: 'M13 5a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 0 0 13 5zM9 21l2.5-6-2.5-2 1.5-5 3.5 1.5 2.5 3M6 12l3-3.5' },
  { nom: 'Muscu', couleur: 'muscu', glyphe: 'M3 9.5v5M6 7v10M18 7v10M21 9.5v5M6 12h12' },
];

const TAILLE_ROND = 46;
const RAYON_MAX = 175; // l'arc prend toute la place qu'il peut, sans sortir de l'écran à gauche
// L'arc part du dessous du bouton (90°) et va vers la gauche (180°), en coordonnées d'écran (0° = à droite, 90° = en bas)
const ANGLE_DEBUT = 90;
const ANGLE_FIN = 180;

// `nu` : dans l'en-tête natif des onglets, iOS 26 pose déjà ses boutons dans une pastille de verre : pas de second rond autour du « + ».
export function BoutonAjoutActivite({ haut, nu = false }: { haut: number; nu?: boolean }) {
  const p = usePalette();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const bouton = useRef<ComponentRef<typeof View>>(null);
  const [ouvert, setOuvert] = useState(false);
  const [centre, setCentre] = useState({ x: width - 40, y: haut + 26 }); // le centre du bouton à l'écran
  const progres = useRef(new Animated.Value(0)).current;
  const userId = useAuth().session?.user.id;
  const enCours = useSeanceEnCours(userId) != null;
  const activiteEnCours = useActiviteEnCours(userId).activite; // une séance est déjà en cours : pas d'autre enregistrement en même temps

  const rayonArc = Math.min(RAYON_MAX, centre.x - 44);
  const ouvrir = () => {
    // Une activité est déjà en cours : le « + » y ramène directement
    if (activiteEnCours) return router.push({ pathname: '/enregistreur-activite', params: { type: activiteEnCours.type } });
    ouvrirEventail();
  };
  const ouvrirEventail = () =>
    bouton.current?.measureInWindow((x, y, w, h) => {
      setCentre({ x: x + w / 2, y: y + h / 2 });
      setOuvert(true);
    });
  const fermer = () => {
    Animated.timing(progres, { toValue: 0, duration: 140, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => setOuvert(false));
  };
  useEffect(() => {
    if (!ouvert) return;
    progres.setValue(0);
    Animated.spring(progres, { toValue: 1, friction: 6, tension: 90, useNativeDriver: true }).start();
  }, [ouvert, progres]);

  const choisir = (s: Sport) => {
    setOuvert(false);
    if (!s.type) return router.push('/enregistreur');
    router.push({ pathname: '/enregistreur-activite', params: { type: s.type } });
  };

  if (enCours && !ouvert) return null;

  return (
    <>
      <Pressable
        ref={bouton}
        collapsable={false}
        onPress={ouvrir}
        accessibilityRole="button"
        accessibilityLabel={activiteEnCours ? "Revenir à l'activité en cours" : "Enregistrer une activité"}
        accessibilityState={{ expanded: ouvert }}
        hitSlop={4}
        style={({ pressed }) => [styles.rond, nu ? { borderColor: 'transparent' } : { backgroundColor: p.surface2, borderColor: p.traitFort }, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}>
          <Path d="M12 5v14M5 12h14" stroke={p.texteDoux} strokeWidth={2.6} strokeLinecap="round" />
        </Svg>
      </Pressable>
      <Modal visible={ouvert} transparent animationType="none" onRequestClose={fermer} statusBarTranslucent>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.62)', opacity: progres }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={fermer} accessibilityRole="button" accessibilityLabel="Fermer sans rien choisir" />
        </Animated.View>
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill} accessibilityViewIsModal>
          {SPORTS_MENU.map((s, i) => {
            const angle = ((ANGLE_DEBUT + (i * (ANGLE_FIN - ANGLE_DEBUT)) / (SPORTS_MENU.length - 1)) * Math.PI) / 180;
            const dx = rayonArc * Math.cos(angle);
            const dy = rayonArc * Math.sin(angle);
            return (
              <Animated.View
                key={s.nom}
                pointerEvents="box-none"
                style={[
                  styles.sport,
                  {
                    left: centre.x - 40,
                    top: centre.y - TAILLE_ROND / 2,
                    opacity: progres,
                    transform: [
                      { translateX: progres.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
                      { translateY: progres.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
                      { scale: progres.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
                    ],
                  },
                ]}
              >
                <Pressable
                  onPress={() => choisir(s)}
                  accessibilityRole="button"
                  accessibilityLabel={s.type ? `${s.nom}, saisie à la main` : `${s.nom}, en direct`}
                  hitSlop={6}
                  style={({ pressed }) => [styles.pastille, { backgroundColor: couleurSport(p, s.couleur), opacity: pressed ? 0.8 : 1 }]}
                >
                  <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" accessible={false}>
                    <Path d={s.glyphe} stroke={p.encreSurCouleur} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
                <Text style={styles.nom}>{s.nom}</Text>
              </Animated.View>
            );
          })}
          {/* Le bouton, par-dessus, devient une croix pour refermer */}
          <Pressable
            onPress={fermer}
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            style={[styles.rond, styles.fermer, { left: centre.x - 19, top: centre.y - 19, backgroundColor: p.surface2, borderColor: p.traitFort }]}
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" accessible={false}>
              <Path d="M6 6l12 12M18 6L6 18" stroke={p.texteDoux} strokeWidth={2.6} strokeLinecap="round" />
            </Svg>
          </Pressable>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  rond: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  fermer: { position: 'absolute', marginRight: 0 },
  sport: { position: 'absolute', width: 80, alignItems: 'center', gap: 4 },
  pastille: { width: TAILLE_ROND, height: TAILLE_ROND, borderRadius: TAILLE_ROND / 2, alignItems: 'center', justifyContent: 'center' },
  nom: { color: '#FFFFFF', fontFamily: police.titre700, fontSize: 12, textAlign: 'center' },
});
