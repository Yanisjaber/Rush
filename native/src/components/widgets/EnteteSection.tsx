import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Section } from '@/data/accueil/sections';
import { cibleTactile } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le titre d'une section de l'accueil : son nom à gauche, à droite un lien vers l'écran qui détaille le sujet (Calendrier, Bilan, Santé).
// Un widget touché ouvre son détail ; ce lien ouvre l'écran de toute la section.
export function EnteteSection({ section, onOuvrir }: { section: Section; onOuvrir: (chemin: '/calendrier' | '/bilan' | '/sante') => void }) {
  const p = usePalette();
  if (!section.titre) return null;
  const lien = section.lien;
  return (
    <View style={styles.ligne}>
      <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>
        {section.titre}
      </Text>
      {lien ? (
        <Pressable
          onPress={() => onOuvrir(lien.chemin)}
          accessibilityRole="link"
          accessibilityLabel={`Ouvrir ${lien.nom}`}
          hitSlop={{ left: 8, right: 4 }}
          style={({ pressed }) => [styles.lien, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Text style={[typo.petit, { color: p.texteDoux }]}>{lien.nom} ›</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // Une cible tactile de 44 pt de haut, même si le texte est petit
  lien: { minHeight: cibleTactile, justifyContent: 'center', paddingLeft: 12 },
});
