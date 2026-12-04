import { useContext, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ContexteHeros, ContexteTaille, useRemplir } from '@/components/ui/taille';
import { avecAlpha, rayon, sombre, type Palette } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { ContextePalette, usePalette } from '@/theme/usePalette';

// Le cadre de TOUS les widgets : même arrondi, mêmes marges, même titre (une pastille ovale). Chaque widget ne fournit que son contenu
// (chiffre, courbe, liste…) et son titre ; la taille de la boîte vient de la grille (voir Boite et taille.ts).
// Le premier widget d'une page est une « surface relevée » : un ton au-dessus des autres cartes, un filet fin et un reflet sur le bord haut.
// Pas de couleur de sport ici (la couleur désigne le sport dans le contenu : courbes, jours, chiffres).
interface Props {
  titre?: string;
  /** Aplat de couleur (par exemple celle d'un sport) : le contenu écrit en encre foncée. Sans effet sur la surface relevée. */
  couleur?: string;
  /** Pas d'espace sous le titre (les tuiles gèrent le leur). */
  serre?: boolean;
  children?: ReactNode;
}

/** La palette d'une surface relevée : le fond monte d'un ton, donc on échange `surface` et `surface2` (les pastilles et puces restent visibles). */
function paletteRelevee(base: Palette): Palette {
  return { ...base, surface: base.surface2, surface2: base.surface };
}

/** Le titre d'un widget : une petite pastille ovale en majuscules, la même partout. */
export function TitreWidget({ titre, serre = false, petit = false }: { titre: string; serre?: boolean; petit?: boolean }) {
  const p = usePalette();
  return (
    <View style={[styles.pastille, { backgroundColor: p.surface2 }, !serre && styles.espace, petit && styles.petite]}>
      {/* Sur deux lignes si besoin (une tuile S est étroite) ; une seule dans la ligne fine XS (`petit`) */}
      <Text numberOfLines={petit ? 1 : 2} style={[typo.micro, { color: p.texteDoux }]}>
        {titre}
      </Text>
    </View>
  );
}

export function CadreWidget({ titre, couleur, serre = false, children }: Props) {
  const base = usePalette();
  const taille = useContext(ContexteTaille);
  const releve = !!useContext(ContexteHeros) && !couleur;
  const remplir = useRemplir();
  const palette = releve ? paletteRelevee(base) : base;
  const fin = taille === 'xs'; // 60 pt de haut : des marges réduites
  // Le reflet : un filet clair sur le bord haut seulement (React Native n'a pas d'ombre intérieure)
  const reflet = base === sombre ? avecAlpha('#ffffff', 0.08) : '#ffffff';

  return (
    <View
      style={[
        styles.cadre,
        { backgroundColor: couleur ?? (releve ? base.surface2 : avecAlpha(base.surface, 0.78)) },
        releve && { borderWidth: 1, borderColor: base.trait, borderTopColor: reflet },
        fin && styles.cadreFin,
        remplir,
      ]}
    >
      <ContextePalette.Provider value={palette}>
        {titre ? <TitreWidget titre={titre} serre={serre} /> : null}
        <View style={styles.corps}>{children}</View>
      </ContextePalette.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: { borderRadius: rayon.bloc, paddingHorizontal: 16, paddingVertical: 14, overflow: 'hidden' },
  // XS : une ligne de 60 pt
  cadreFin: { paddingVertical: 5 },
  pastille: { alignSelf: 'flex-start', maxWidth: '100%', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 3 },
  espace: { marginBottom: 10 },
  petite: { paddingVertical: 1 },
  corps: { flex: 1 },
});
