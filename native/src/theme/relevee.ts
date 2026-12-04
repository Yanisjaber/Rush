import type { ViewStyle } from 'react-native';
import { avecAlpha, sombre, type Palette } from './couleurs';

// La « surface relevée » : le cadre du premier widget d'une page et des blocs héros (chiffre clé d'un écran).
// Un ton au-dessus des autres cartes, un filet fin et un reflet clair sur le bord haut. Pas d'ornement, pas de couleur de sport.

/** La palette à donner au contenu d'une surface relevée : le fond monte d'un ton, donc `surface` et `surface2` s'échangent (les pastilles et puces restent visibles). */
export function paletteRelevee(base: Palette): Palette {
  return { ...base, surface: base.surface2, surface2: base.surface };
}

/** Le fond, le filet et le reflet d'une surface relevée (React Native n'a pas d'ombre intérieure : le reflet est le filet du haut). */
export function styleRelevee(base: Palette): ViewStyle {
  return {
    backgroundColor: base.surface2,
    borderWidth: 1,
    borderColor: base.trait,
    borderTopColor: base === sombre ? avecAlpha('#ffffff', 0.08) : '#ffffff',
  };
}
