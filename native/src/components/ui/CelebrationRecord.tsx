import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { formatNombre } from '@/data/outils/format';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La célébration d'un record battu en direct, « comme dans un jeu » : l'écran s'assombrit, un anneau d'or éclate, des étincelles partent du centre,
// « NOUVEAU RECORD » claque au milieu, le 1RM monte de l'ancien au nouveau chiffre et l'écart (« +5 kg ») apparaît.
// Elle se joue une fois, quand une série validée bat le record de l'exercice (pas à l'ouverture d'une séance qui en a déjà un), et se ferme seule (ou d'un toucher).
interface Props {
  /** L'exercice ouvert et le nombre de séries déjà faites dessus : la célébration part quand ce nombre monte ET que le record change. */
  cle: string;
  nom: string;
  nbSeries: number;
  /** Le record du moment (1RM estimé, en kg) et l'ancien ; null = pas de record. */
  rm: number | null;
  ancienRm: number | null;
  /** L'heure de la dernière série validée à la main : sans validation à l'instant (retour sur une séance, historique qui charge), pas de célébration. */
  validationMs: number;
}

const ETINCELLES = Array.from({ length: 30 }, (_, i) => {
  const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.11;
  return { angle, distance: 110 + ((i * 37) % 90), taille: 6 + ((i * 5) % 7), tour: (i % 2 ? 1 : -1) * (180 + ((i * 53) % 360)), gris: i % 4 === 0, rond: i % 3 === 0 };
});

export function CelebrationRecord({ cle, nom, nbSeries, rm, ancienRm, validationMs }: Props) {
  const p = usePalette();
  const [actif, setActif] = useState<{ nom: string; rm: number; ancien: number } | null>(null);
  const [affiche, setAffiche] = useState(0);
  const [calme, setCalme] = useState(false);
  const precedent = useRef<{ cle: string; nb: number; rm: number | null } | null>(null);
  const fond = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const titre = useRef(new Animated.Value(0)).current;
  const carte = useRef(new Animated.Value(0)).current;
  const compte = useRef(new Animated.Value(0)).current;

  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setCalme).catch(() => {}); }, []);

  // Détecte « une série vient de battre le record » (et pas un historique qui finit de charger)
  const rmArrondi = rm == null ? null : Math.round(rm * 10);
  useEffect(() => {
    const avant = precedent.current;
    precedent.current = { cle, nb: nbSeries, rm: rmArrondi };
    if (rm == null || rmArrondi == null || ancienRm == null || !avant) return;
    if (avant.cle === cle && nbSeries > avant.nb && avant.rm !== rmArrondi && Date.now() - validationMs < 2500) setActif({ nom, rm, ancien: ancienRm });
  }, [cle, nbSeries, rmArrondi]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!actif) return;
    fond.setValue(0); burst.setValue(0); titre.setValue(0); carte.setValue(0); compte.setValue(0);
    setAffiche(Math.round(actif.ancien));
    Vibration.vibrate(calme ? 40 : [0, 60, 50, 60, 50, 120]);
    const id = compte.addListener(({ value }) => setAffiche(Math.round(actif.ancien + (actif.rm - actif.ancien) * value)));
    const anim = Animated.parallel([
      Animated.timing(fond, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(burst, { toValue: 1, duration: calme ? 1 : 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(titre, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }),
      Animated.sequence([Animated.delay(250), Animated.spring(carte, { toValue: 1, friction: 6, tension: 120, useNativeDriver: true })]),
      Animated.sequence([Animated.delay(450), Animated.timing(compte, { toValue: 1, duration: calme ? 1 : 1000, easing: Easing.out(Easing.quad), useNativeDriver: false })]),
    ]);
    anim.start();
    const sortie = setTimeout(() => setActif(null), calme ? 2200 : 3600);
    return () => { clearTimeout(sortie); compte.removeListener(id); anim.stop(); };
  }, [actif, calme, fond, burst, titre, carte, compte]);

  const etincelles = useMemo(() => ETINCELLES, []);
  if (!actif) return null;
  const gain = Math.round((actif.rm - actif.ancien) * 10) / 10;
  const or = p.record;
  return (
    <Pressable
      onPress={() => setActif(null)}
      accessibilityRole="alert"
      accessibilityLabel={`Nouveau record sur ${actif.nom} : 1RM estimé de ${formatNombre(Math.round(actif.rm))} kilos, ${formatNombre(gain)} de plus qu'avant. Toucher pour fermer`}
      style={styles.plein}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000000', opacity: fond.interpolate({ inputRange: [0, 1], outputRange: [0, 0.82] }) }]} />
      <View pointerEvents="none" style={styles.centre}>
        {/* L'anneau d'or qui éclate, puis les étincelles */}
        {!calme ? (
          <>
            <Animated.View style={[styles.anneau, { borderColor: or, opacity: burst.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.9, 0] }), transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.2, 3.2] }) }] }]} />
            {etincelles.map((e, i) => (
              <Animated.View
                key={i}
                style={{
                  position: 'absolute',
                  width: e.taille,
                  height: e.rond ? e.taille : e.taille * 1.8,
                  borderRadius: e.rond ? e.taille : 2,
                  backgroundColor: e.gris ? '#FFFFFF' : or,
                  opacity: burst.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(e.angle) * e.distance] }) },
                    { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(e.angle) * e.distance + 40] }) },
                    { rotate: burst.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${e.tour}deg`] }) },
                  ],
                }}
              />
            ))}
          </>
        ) : null}
        <Animated.View style={{ alignItems: 'center', gap: espace.e3, opacity: titre, transform: [{ scale: titre.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] }}>
          <Text style={[styles.etiquette, { color: or }]}>★  NOUVEAU RECORD  ★</Text>
          <Text numberOfLines={2} style={[styles.exo, { color: '#FFFFFF' }]}>{actif.nom}</Text>
        </Animated.View>
        <Animated.View style={[styles.carte, { borderColor: or, opacity: carte, transform: [{ translateY: carte.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }, { scale: carte.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }]}>
          <Text style={[typo.micro, { color: '#C9CCCF', letterSpacing: 2 }]}>1RM ESTIMÉ</Text>
          <Text style={[styles.chiffre, { color: or }]}>
            {formatNombre(affiche)}
            <Text style={styles.unite}> kg</Text>
          </Text>
          <View style={[styles.gain, { backgroundColor: or }]}>
            <Text style={[typo.corpsFort, { color: p.encreSurCouleur }]}>▲ +{formatNombre(gain)} kg</Text>
          </View>
          <Text style={[typo.petit, { color: '#C9CCCF' }]}>ancien record : {formatNombre(Math.round(actif.ancien))} kg</Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plein: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, elevation: 50 },
  centre: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: espace.e5, gap: espace.e5 },
  anneau: { position: 'absolute', width: 160, height: 160, borderRadius: 80, borderWidth: 6 },
  etiquette: { fontFamily: police.titre800, fontSize: 26, letterSpacing: 2, textAlign: 'center' },
  exo: { fontFamily: police.titre800, fontSize: 34, textAlign: 'center' },
  carte: { alignItems: 'center', gap: espace.e2, paddingVertical: espace.e5, paddingHorizontal: espace.e6, borderRadius: 28, borderWidth: 2, backgroundColor: 'rgba(20,20,22,0.92)', minWidth: 240 },
  chiffre: { fontFamily: police.titre800, fontSize: 72, lineHeight: 80, fontVariant: ['tabular-nums'] },
  unite: { fontSize: 28 },
  gain: { borderRadius: 99, paddingHorizontal: espace.e4, paddingVertical: espace.e2 },
});
