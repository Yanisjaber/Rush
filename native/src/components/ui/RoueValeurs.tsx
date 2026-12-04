import { useEffect, useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Une roue à la façon du sélecteur iOS : trois lignes visibles, celle du milieu (entre les deux traits) est la valeur choisie.
// On la fait glisser, elle s'aimante sur une ligne. Pour VoiceOver : « ajustable » (balayer vers le haut ou le bas change la valeur).
export const HAUTEUR_LIGNE = 40;

interface Props {
  valeurs: string[];
  index: number;
  onChange: (index: number) => void;
  etiquette: string;
  /** Couleur des deux traits de la ligne choisie. */
  couleur: string;
  /** Fond de la bulle (les lignes du haut et du bas s'estompent dessus). */
  fond: string;
}

export function RoueValeurs({ valeurs, index, onChange, etiquette, couleur, fond }: Props) {
  const p = usePalette();
  const ref = useRef<ScrollViewInstance>(null);
  const courant = useRef(index);
  courant.current = index;

  // Quand l'index change autrement qu'au doigt (VoiceOver), on amène la roue sur la bonne ligne
  useEffect(() => {
    ref.current?.scrollTo({ y: index * HAUTEUR_LIGNE, animated: true });
  }, [index]);

  const fin = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.max(0, Math.min(valeurs.length - 1, Math.round(e.nativeEvent.contentOffset.y / HAUTEUR_LIGNE)));
    if (i !== courant.current) onChange(i);
  };

  return (
    <View
      style={[styles.roue, { borderColor: p.trait, backgroundColor: p.fond }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={etiquette}
      accessibilityValue={{ text: valeurs[index] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment') onChange(Math.min(valeurs.length - 1, index + 1));
        if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(0, index - 1));
      }}
    >
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={HAUTEUR_LIGNE}
        decelerationRate="fast"
        contentOffset={{ x: 0, y: index * HAUTEUR_LIGNE }}
        contentContainerStyle={{ paddingVertical: HAUTEUR_LIGNE }}
        onMomentumScrollEnd={fin}
        onScrollEndDrag={fin}
        scrollEventThrottle={16}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        {valeurs.map((v, i) => (
          <View key={v} style={styles.ligne}>
            <Text style={[typo.titre2, { color: p.texte, fontVariant: ['tabular-nums'] }]}>{v}</Text>
          </View>
        ))}
      </ScrollView>
      {/* Les lignes du haut et du bas s'estompent, et deux traits encadrent la valeur choisie */}
      <View pointerEvents="none" style={[styles.estompe, { top: 0, backgroundColor: fond }]} />
      <View pointerEvents="none" style={[styles.estompe, { bottom: 0, backgroundColor: fond }]} />
      <View pointerEvents="none" style={[styles.bande, { borderColor: couleur }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  roue: { height: HAUTEUR_LIGNE * 3, borderWidth: 1, borderRadius: 8, overflow: 'hidden' },
  ligne: { height: HAUTEUR_LIGNE, alignItems: 'center', justifyContent: 'center' },
  estompe: { position: 'absolute', left: 0, right: 0, height: HAUTEUR_LIGNE, opacity: 0.65 },
  bande: { position: 'absolute', left: 0, right: 0, top: HAUTEUR_LIGNE, height: HAUTEUR_LIGNE, borderTopWidth: 2, borderBottomWidth: 2 },
});
