import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DetailWattsKilo } from '@/components/bilan/DetailWattsKilo';
import { espace } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { usePalette } from '@/theme/usePalette';

// La page dédiée au suivi des watts par kilo : le tableau année par année (FTP, poids, W/kg, écart) et la courbe mensuelle. On y arrive par le widget en bas de Bilan › Records (vélo).
export default function EcranWattsKilo() {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  return (
    <ScrollView contentContainerStyle={[styles.contenu, { paddingBottom: bas + espace.e5 }]}>
      <DetailWattsKilo couleur={couleurSport(p, 'velo')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenu: { padding: espace.e4, gap: espace.e4 },
});
