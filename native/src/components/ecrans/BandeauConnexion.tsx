import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { espace, rayon } from '@/theme/couleurs';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Message de l'accueil pour un compte sans connexion : il propose de brancher une app (Strava aujourd'hui, d'autres demain). « Pas maintenant » le ferme, et il ne revient plus.
export function BandeauConnexion({ onFermer }: { onFermer: () => void }) {
  const p = usePalette();
  const router = useRouter();
  return (
    <View style={[styles.carte, { backgroundColor: p.surface, borderColor: p.traitFort }]}>
      <View style={styles.texte}>
        <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>
          Tes sorties arrivent toutes seules
        </Text>
        <View style={styles.bouton}>
          <Bouton petit onPress={() => router.push('/parametres/connexions')}>
            Connecter une app
          </Bouton>
          <Bouton petit variante="discret" onPress={onFermer} accessibilityLabel="Pas maintenant : fermer ce message">
            Pas maintenant
          </Bouton>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { flexDirection: 'row', alignItems: 'flex-start', gap: espace.e2, borderRadius: rayon.bloc, borderWidth: 1, paddingHorizontal: 20, paddingVertical: 12 },
  texte: { flex: 1, gap: 4, alignItems: 'center' },
  titre: { fontFamily: police.titre800, fontSize: 18, lineHeight: 22, letterSpacing: -0.2, textAlign: 'center' },
  bouton: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: espace.e2, marginTop: espace.e2 },
});
