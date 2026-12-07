import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { avecAlpha, clair, espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Un bouton secondaire PLEINE LARGEUR en verre liquide (iOS 26) : une vue de verre posée par la mise en page normale de l'app,
// donc elle prend toute la largeur de son conteneur sans mesure ni astuce (le bouton SwiftUI de BoutonNatif, lui, se cale sur sa taille
// de contenu dans certains écrans). Sans verre liquide (Android, iPhone plus ancien) : un aplat discret de la même forme.
const VERRE = (() => {
  try {
    return isLiquidGlassAvailable();
  } catch {
    return false;
  }
})();

export function BoutonVerre({ libelle, onPress, accessibilityLabel }: { libelle: string; onPress: () => void; accessibilityLabel?: string }) {
  const p = usePalette();
  const contenu = (
    <Text numberOfLines={1} style={[typo.corpsFort, { color: p.texte }]}>
      {libelle}
    </Text>
  );
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? libelle}
      style={({ pressed }) => [styles.zone, { opacity: pressed ? 0.85 : 1 }]}
    >
      {VERRE ? (
        <GlassView glassEffectStyle="regular" tintColor={p.fond === clair.fond ? avecAlpha(p.texte, 0.08) : avecAlpha(p.fond, 0.7)} colorScheme={p.fond === clair.fond ? 'light' : 'dark'} style={styles.bouton}>
          {contenu}
        </GlassView>
      ) : (
        <GlassFallback>{contenu}</GlassFallback>
      )}
    </Pressable>
  );
}

// Le repli sans verre : le fond des cartes secondaires, même forme
function GlassFallback({ children }: { children: ReactNode }) {
  const p = usePalette();
  return <View style={[styles.bouton, { backgroundColor: p.surface2, borderColor: p.traitFort, borderWidth: 1 }]}>{children}</View>;
}

const styles = StyleSheet.create({
  zone: { alignSelf: 'stretch' },
  bouton: { minHeight: 56, borderRadius: rayon.rond, alignItems: 'center', justifyContent: 'center', paddingHorizontal: espace.e5, overflow: 'hidden' },
});
