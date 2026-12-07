import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { CadreWidget } from '@/components/widgets/CadreWidget';
import { Boite, Emplacement, GrilleWidgets } from '@/components/widgets/GrilleWidgets';
import { solitaires } from '@/data/accueil/grille';
import { WIDGETS, type IdWidget, type WidgetPlace } from '@/data/accueil/registre';
import { dateIsoLocale } from '@/data/outils/format';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'Accueil d'un compte qui a passé « Deux pas » sans rien importer (maquette 6) : UN grand message en haut avec les deux chemins,
// puis les widgets en silhouettes (« — »), à leur place et à leur taille. Pas un bouton par widget. Tout se remplit tout seul à la première séance.
export function AccueilSansDonnee({ widgets }: { widgets: WidgetPlace[] }) {
  const p = usePalette();
  const router = useRouter();
  const seuls = solitaires(widgets.map((w) => w.taille));
  return (
    <View style={{ gap: 12 }}>
      <CadreWidget titre="Ton accueil">
        <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>Ton accueil est vide</Text>
        <Text style={[typo.corps, { color: p.texteDoux, marginTop: 4 }]}>Branche une app ou saisis une séance : tous les widgets se remplissent.</Text>
        <View style={styles.boutons}>
          <Bouton petit onPress={() => router.push('/parametres/connexions')}>Connecter une app</Bouton>
          <Bouton petit variante="discret" onPress={() => router.push({ pathname: '/ajout-sortie', params: { date: dateIsoLocale() } })}>Saisir</Bouton>
        </View>
      </CadreWidget>
      <GrilleWidgets>
        {widgets.map((w, i) => (
          <Emplacement key={w.id} taille={w.taille} seul={seuls[i]}>
            {/* Une silhouette : la vraie boîte du widget (même taille que le vrai), titre et tiret estompés. Lue comme « vide » par VoiceOver. */}
            <Boite taille={w.taille}>
              <View accessible accessibilityLabel={`${WIDGETS[w.id as IdWidget]?.nom ?? 'Widget'} : pas encore de données`} style={styles.silhouette}>
                <CadreWidget titre={WIDGETS[w.id as IdWidget]?.nom ?? ''}>
                  <Text style={[styles.tiret, { color: p.texteMuet }]}>—</Text>
                </CadreWidget>
              </View>
            </Boite>
          </Emplacement>
        ))}
      </GrilleWidgets>
    </View>
  );
}

const styles = StyleSheet.create({
  titre: { fontFamily: police.titre800, fontSize: 22, lineHeight: 26, letterSpacing: -0.3 },
  boutons: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  silhouette: { height: '100%', opacity: 0.55 },
  tiret: { fontFamily: police.titre800, fontSize: 30, lineHeight: 34 },
});
