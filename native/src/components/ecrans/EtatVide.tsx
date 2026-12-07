import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { pasPremierLancement } from '@/data/accueil/premier-lancement';
import { dateIsoLocale } from '@/data/outils/format';
import { cibleTactile, espace, fondCarte, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { SPORTS, type CleSport } from '@/theme/sports';
import { usePalette } from '@/theme/usePalette';

// L'accueil d'un compte neuf (aucune séance, aucun objectif) : deux pas avec une jauge, à la place des widgets vides.
// 1) les sports (déjà faits si on les a cochés à l'arrivée), 2) récupérer ses séances. Il disparaît dès que le compte a une donnée.
export function EtatVide({ hauteur, sports, onPasser }: { hauteur: number; sports: string[] | null; onPasser: () => void }) {
  const p = usePalette();
  const router = useRouter();
  const { sportsFaits, faits, total } = pasPremierLancement(sports);
  const nomsSports = (sports ?? []).map((s) => SPORTS[s as CleSport]?.court ?? s).join(', ');

  const pas = [
    {
      fait: sportsFaits,
      titre: sportsFaits ? 'Tes sports' : 'Choisir tes sports',
      detail: sportsFaits ? `${nomsSports} · Fait` : 'Ton accueil se compose avec eux',
      aller: () => router.push('/parametres/sports'),
    },
    { fait: false, titre: 'Récupérer tes séances', detail: 'Depuis une app, ou un fichier GPX, FIT, TCX', aller: () => router.push('/parametres/connexions') },
  ];
  const courant = pas.findIndex((x) => !x.fait); // le prochain pas à faire, entouré

  return (
    <View style={[styles.page, { minHeight: hauteur }]}>
      <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>
        {"Deux pas, et ton accueil s'allume."}
      </Text>
      <Text style={[typo.corps, { color: p.texteDoux }]}>{`${faits} sur ${total} de fait.`}</Text>
      <View style={styles.jauge} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {pas.map((x, i) => (
          <View key={i} style={[styles.segment, { backgroundColor: x.fait ? p.ok : p.trait }]} />
        ))}
      </View>
      <View style={{ gap: espace.e2 }}>
        {pas.map((x, i) => (
          <Pressable
            key={x.titre}
            onPress={x.aller}
            accessibilityRole="button"
            accessibilityLabel={`${x.titre}. ${x.fait ? 'Fait. ' : ''}${x.detail}`}
            style={({ pressed }) => [
              styles.carte,
              { backgroundColor: fondCarte(p), borderColor: i === courant ? p.texte : 'transparent', opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.numero, { color: x.fait ? p.ok : i === courant ? p.texte : p.texteMuet }]}>{x.fait ? '✓' : String(i + 1)}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>{x.titre}</Text>
              <Text style={[typo.petit, { color: p.texteDoux }]}>{x.detail}</Text>
            </View>
            <Text style={[styles.fleche, { color: i === courant ? p.texte : p.texteMuet }]}>›</Text>
          </Pressable>
        ))}
      </View>
      <Bouton variante="discret" onPress={() => router.push({ pathname: '/ajout-sortie', params: { date: dateIsoLocale() } })}>
        Saisir une séance à la main
      </Bouton>
      {/* Sortie de l'écran : on ouvre l'Accueil normal, sans rien faire de plus */}
      <Pressable onPress={onPasser} accessibilityRole="button" accessibilityLabel="Pas maintenant : ouvrir l'accueil" style={styles.plusTard}>
        <Text style={[typo.corpsFort, { color: p.texteDoux, textDecorationLine: 'underline' }]}>Pas maintenant</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: espace.e3, paddingHorizontal: espace.e4, paddingTop: espace.e4, paddingBottom: espace.e6 },
  titre: { fontFamily: police.titre800, fontSize: 34, lineHeight: 36, letterSpacing: -0.7 },
  jauge: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 6, borderRadius: 3 },
  carte: { minHeight: cibleTactile + 12, flexDirection: 'row', alignItems: 'center', gap: espace.e3, borderRadius: rayon.bloc, borderWidth: 1.5, paddingHorizontal: espace.e4, paddingVertical: espace.e3 },
  numero: { width: 28, fontFamily: police.titre700, fontSize: 22, lineHeight: 26 },
  plusTard: { minHeight: cibleTactile, alignItems: 'center', justifyContent: 'center' },
  fleche: { fontSize: 24, lineHeight: 28 },
});
