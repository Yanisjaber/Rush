import { StyleSheet, Text, View } from 'react-native';
import { BarreSports } from '@/components/graphes/BarreSports';
import { FondDegrade } from '@/components/ui/FondDegrade';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Un onglet gelé : la même barre du haut que les autres écrans, puis « Disponible bientôt » au centre (voir data/outils/ecrans-geles.ts).
// Même langage que « Bientôt » de Garmin dans Paramètres › Connexions : pastille grise, mot discret.
export function EcranBientot({ titre, phrase }: { titre: string; phrase: string }) {
  const p = usePalette();
  return (
    <View style={styles.page}>
      <FondDegrade />
      <BarreSports titre={titre} />
      <View style={styles.centre} accessible accessibilityLabel={`${titre} : disponible bientôt. ${phrase}`}>
        <View style={styles.statut}>
          <View style={[styles.pastille, { backgroundColor: p.traitFort }]} />
          <Text style={[typo.corpsFort, { color: p.texteDoux }]}>Bientôt</Text>
        </View>
        <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>Disponible bientôt</Text>
        <Text style={[typo.corps, { color: p.texteDoux, textAlign: 'center' }]}>{phrase}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: 'transparent' },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espace.e3, paddingHorizontal: espace.e6, paddingBottom: 90 },
  statut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  pastille: { width: 10, height: 10, borderRadius: 5 },
  titre: { fontFamily: police.titre800, fontSize: 28, lineHeight: 32, letterSpacing: -0.4, textAlign: 'center' },
});
