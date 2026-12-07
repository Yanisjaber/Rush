import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { usePalette } from '@/theme/usePalette';

// Un bouton rond avec une icône seule (le retour de « Mon compte »). C'est la version JS (Android, iPhone sans verre liquide) :
// un rond de 44 pt au fond discret ; sur iOS 26, BoutonRond.ios.tsx dessine le vrai bouton d'Apple en verre.
export interface PropsBoutonRond {
  /** Ce que lit VoiceOver */
  libelle: string;
  onPress: () => void;
}

export function BoutonRond({ libelle, onPress }: PropsBoutonRond) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      style={({ pressed }) => [styles.rond, { backgroundColor: p.surface2, borderColor: p.traitFort, opacity: pressed ? 0.7 : 1 }]}
    >
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Path d="M15 5l-7 7 7 7" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rond: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
