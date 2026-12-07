import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { rayon } from '@/theme/couleurs';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Un bouton. Toujours au moins 44 pt de haut (cible tactile). Version JS : web et repli. Sur iOS, Bouton.ios.tsx dessine le vrai bouton SwiftUI
// (verre liquide d'iOS 26) ; sur Android, Bouton.android.tsx le vrai bouton Material (Jetpack Compose).
// variante : 'principal' (aplat clair), 'discret' (contour) ou 'danger' (contour et texte rouges : suppression).
export interface PropsBouton {
  variante?: 'principal' | 'discret' | 'danger';
  onPress: () => void;
  children: ReactNode;
  accessibilityLabel?: string;
  /** Plus bas (32 pt) pour les petits widgets ; la zone tactile reste de 44 pt grâce à hitSlop. */
  petit?: boolean;
  /** Bloque le bouton (par exemple pendant un enregistrement) : il devient pâle et ne réagit plus. */
  disabled?: boolean;
}

export function Bouton({ variante = 'principal', onPress, children, accessibilityLabel, petit, disabled }: PropsBouton) {
  const p = usePalette();
  const styles = {
    principal: { fond: p.texte, texte: p.fond, contour: undefined },
    discret: { fond: 'transparent', texte: p.texte, contour: p.traitFort },
    danger: { fond: 'transparent', texte: p.danger, contour: p.danger },
  }[variante];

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
        { backgroundColor: styles.fond, opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
        styles.contour ? { borderColor: styles.contour, borderWidth: 1 } : null,
      ]}
    >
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

/** Le texte d'un bouton, si ses enfants sont du texte ou des nombres (sinon null : on garde le bouton JS qui sait afficher n'importe quoi). */
export function texteDuBouton(children: ReactNode): string | null {
  const parts = Array.isArray(children) ? children : [children];
  let texte = '';
  for (const c of parts) {
    if (c === null || c === undefined || c === false || c === true) continue;
    if (typeof c === 'string' || typeof c === 'number') texte += String(c);
    else return null;
  }
  return texte;
}
