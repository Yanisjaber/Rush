import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { rayon } from '@/theme/couleurs';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les onglets du Bilan (Résumé, Rythme, Records, Progrès) : une capsule, une pastille qui glisse sous l'onglet choisi.
// Tout est dessiné en React Native (aucun contrôle natif) : la largeur vient de la place disponible à côté du menu d'année, la hauteur est fixe.
// Un contrôle natif SwiftUI faisait glisser la rangée sous les tuiles dès que le menu d'année changeait de largeur.
const HAUTEUR = 32;
const MARGE = 2; // entre la capsule et la pastille

interface Props<T extends string> {
  onglets: { cle: T; nom: string }[];
  actuel: T;
  onChoisir: (cle: T) => void;
  /** Phrase lue par VoiceOver pour la rangée. */
  etiquette: string;
}

export function OngletsBilan<T extends string>({ onglets, actuel, onChoisir, etiquette }: Props<T>) {
  const p = usePalette();
  const reduit = useReducedMotion();
  const [largeur, setLargeur] = useState(0);
  const rang = Math.max(0, onglets.findIndex((o) => o.cle === actuel));
  const segment = largeur > 0 ? (largeur - 2 * MARGE) / onglets.length : 0;
  const position = useSharedValue(rang);
  useEffect(() => {
    position.value = reduit ? rang : withSpring(rang, { damping: 18, stiffness: 220, mass: 0.8 });
  }, [rang, reduit, position]);
  const pastille = useAnimatedStyle(() => ({ transform: [{ translateX: position.value * segment }] }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={etiquette}
      onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
      style={[styles.capsule, { backgroundColor: p.surface }]}
    >
      {segment > 0 ? <Animated.View pointerEvents="none" style={[styles.pastille, { width: segment, backgroundColor: p.surface2, borderColor: p.traitFort }, pastille]} /> : null}
      {onglets.map((o) => {
        const actif = o.cle === actuel;
        return (
          <Pressable
            key={o.cle}
            onPress={() => onChoisir(o.cle)}
            hitSlop={{ top: 6, bottom: 6 }} // 32 + 12 = 44 pt touchables
            accessibilityRole="tab"
            accessibilityState={{ selected: actif }}
            accessibilityLabel={o.nom}
            style={styles.onglet}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[styles.nom, { color: actif ? p.texte : p.texteDoux }]}>
              {o.nom}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  capsule: { flex: 1, height: HAUTEUR, flexDirection: 'row', alignItems: 'center', borderRadius: rayon.rond, padding: MARGE },
  pastille: { position: 'absolute', top: MARGE, left: MARGE, bottom: MARGE, borderRadius: rayon.rond, borderWidth: StyleSheet.hairlineWidth },
  onglet: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  nom: { fontFamily: police.texte600, fontSize: 13 },
});
