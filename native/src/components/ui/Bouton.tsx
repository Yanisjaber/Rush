import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { avecAlpha, clair, rayon } from '@/theme/couleurs';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Un bouton. Toujours au moins 44 pt de haut (cible tactile). Sur iOS 26 il est en verre liquide natif (pilule) : plein et clair pour le
// principal, verre sombre pour le discret. Ailleurs (Android, iPhone plus ancien), l'aplat d'avant.
// variante : 'principal' (aplat clair) ou 'discret' (contour).
interface Props {
  variante?: 'principal' | 'discret';
  onPress: () => void;
  children: ReactNode;
  accessibilityLabel?: string;
  /** Plus bas (32 pt) pour les petits widgets ; la zone tactile reste de 44 pt grâce à hitSlop. */
  petit?: boolean;
  /** Bloque le bouton (par exemple pendant un enregistrement) : il devient pâle et ne réagit plus. */
  disabled?: boolean;
}

const VERRE = (() => {
  try {
    return isLiquidGlassAvailable();
  } catch {
    return false;
  }
})();

export function Bouton({ variante = 'principal', onPress, children, accessibilityLabel, petit, disabled }: Props) {
  const p = usePalette();
  const styles = {
    principal: { fond: p.texte, texte: p.fond, contour: undefined },
    discret: { fond: 'transparent', texte: p.texte, contour: p.traitFort },
  }[variante];
  const teinteVerre = variante === 'principal' ? p.texte : p.fond === clair.fond ? avecAlpha(p.texte, 0.08) : avecAlpha(p.fond, 0.7);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={petit ? { top: 6, bottom: 6 } : undefined}
      style={({ pressed }) => [
        base.bouton,
        petit && base.petit,
        VERRE
          ? { backgroundColor: 'transparent', borderRadius: rayon.rond, overflow: 'hidden', opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }
          : { backgroundColor: styles.fond, opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
        !VERRE && styles.contour ? { borderColor: styles.contour, borderWidth: 1 } : null,
      ]}
    >
      {VERRE ? (
        <GlassView
          pointerEvents="none"
          glassEffectStyle="regular"
          tintColor={teinteVerre}
          colorScheme={p.fond === clair.fond ? 'light' : 'dark'}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[base.texte, { color: styles.texte }]}>
        {children}
      </Text>
    </Pressable>
  );
}

const base = StyleSheet.create({
  bouton: { minHeight: 44, paddingHorizontal: 12, borderRadius: rayon.base, alignItems: 'center', justifyContent: 'center' },
  petit: { minHeight: 32, paddingHorizontal: 10 },
  texte: { fontFamily: police.texte600, fontSize: 14, lineHeight: 20 },
});
