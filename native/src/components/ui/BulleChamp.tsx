import { StyleSheet, Text, View } from 'react-native';
import { espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'erreur d'un champ : une petite bulle sous le champ, avec une flèche qui le pointe. Elle disparaît dès que le champ est corrigé
// (l'écran ne l'affiche plus). À la place des phrases rouges sous les champs. Fond = texte du thème, texte = fond : lisible partout.
export function BulleChamp({ message }: { message?: string | null }) {
  const p = usePalette();
  if (!message) return null;
  return (
    <View accessibilityRole="alert" accessibilityLabel={`Erreur : ${message}`} style={styles.conteneur}>
      <View style={[styles.fleche, { backgroundColor: p.texte }]} />
      <View style={[styles.bulle, { backgroundColor: p.texte }]}>
        <Text style={[typo.petit, { color: p.fond, fontWeight: '600' }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { alignSelf: 'flex-start', marginTop: espace.e2, marginLeft: espace.e4, maxWidth: '92%' },
  bulle: { borderRadius: rayon.l + 4, paddingHorizontal: espace.e3, paddingVertical: 10 },
  fleche: { position: 'absolute', top: -5, left: 18, width: 12, height: 12, transform: [{ rotate: '45deg' }] },
});
