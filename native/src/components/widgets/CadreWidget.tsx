import { useContext, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ContexteTaille, useRemplir } from '@/components/ui/taille';
import { fondCarte, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le cadre de TOUS les widgets, le premier de la page compris : même arrondi, mêmes marges, même titre (une pastille ovale), même fond.
// Chaque widget ne fournit que son contenu (chiffre, courbe, liste…) et son titre ; la taille de la boîte vient de la grille (voir Boite et taille.ts).
interface Props {
  titre?: string;
  /** Aplat de couleur (par exemple celle d'un sport) : le contenu écrit en encre foncée. */
  couleur?: string;
  /** Pas d'espace sous le titre (les tuiles gèrent le leur). */
  serre?: boolean;
  children?: ReactNode;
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
  const p = usePalette();
  const taille = useContext(ContexteTaille);
  const remplir = useRemplir();
  const fin = taille === 'xs'; // 60 pt de haut : des marges réduites

  return (
    <View style={[styles.cadre, { backgroundColor: couleur ?? fondCarte(p) }, fin && styles.cadreFin, remplir]}>
      {titre ? <TitreWidget titre={titre} serre={serre} /> : null}
      <View style={styles.corps}>{children}</View>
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
