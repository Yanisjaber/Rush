import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { MannequinsSeance } from '@/components/graphes/MannequinsSeance';
import { musclesDeLaSeance } from '@/data/sports/muscles-seance';
import { useSeriesSeance } from '@/hooks/useSeriesSeance';
import { useSeanceEnCours } from '@/stores/seance-en-cours';
import { useAuth } from '@/stores/auth';
import { espace } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La page des muscles de la séance en cours (on y arrive en touchant la vignette du corps dans l'enregistreur) :
// le mannequin de face et de dos, muscles teintés, puis le classement des muscles travaillés (effort en % et séries).
const nombre = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','));

export default function MusclesSeance() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const userId = useAuth().session?.user.id;
  const seance = useSeanceEnCours(userId);
  const force = useSeriesSeance(seance?.id ?? '', !!seance);
  const couleur = couleurSport(p, 'muscu');
  const classement = useMemo(() => Object.values(musclesDeLaSeance(force.series)).sort((a, b) => b.pct - a.pct), [force.series]);
  const plus = classement[0]?.pct || 1;

  // Une fenêtre qui monte du bas commence déjà sous la barre d'état : pas de marge de sécurité en haut, le titre est tout en haut.
  // Tout tient dans UNE seule ScrollView : deux blocs côte à côte dans une feuille se superposaient (la liste passait sur le titre).
  // Le titre et le mannequin forment un en-tête COLLANT (stickyHeaderIndices) : ils restent en haut, seules les barres défilent dessous.
  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.fond }} contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, espace.e4) }} contentInsetAdjustmentBehavior="never" stickyHeaderIndices={[0]}>
      <View style={{ backgroundColor: p.fond }}>
        <View style={styles.haut}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour à la séance" style={({ pressed }) => [styles.retour, pressed && { opacity: 0.6 }]}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 9l6 6 6-6" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </Pressable>
          <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>Muscles de la séance</Text>
        </View>
        <View style={styles.mannequin}>
          <MannequinsSeance series={force.series} chargement={force.chargement} erreur={force.erreur} />
        </View>
      </View>
      {classement.length ? (
        <View style={{ padding: espace.e4, gap: espace.e3 }}>
          {classement.map((m) => (
            <View key={m.slug} accessible accessibilityLabel={`${m.nom} : ${Math.round((m.pct / 130) * 100)} % d'effort, ${nombre(Math.round(m.series * 10) / 10)} séries`} style={{ gap: 6 }}>
              <View style={styles.ligne}>
                <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{m.nom}</Text>
                <Text style={[typo.petit, { color: p.texteDoux, fontVariant: ['tabular-nums'] }]}>{nombre(Math.round(m.series * 10) / 10)} série{m.series > 1 ? 's' : ''} · {Math.round((m.pct / 130) * 100)} %</Text>
              </View>
              <View style={[styles.piste, { backgroundColor: p.surface2 }]}>
                <View style={[styles.barre, { backgroundColor: couleur, width: `${Math.max(4, Math.round((m.pct / plus) * 100))}%` }]} />
              </View>
            </View>
          ))}
        </View>
      ) : !force.chargement ? (
        <Text style={[typo.corps, { color: p.texteMuet, textAlign: 'center', padding: espace.e4 }]}>Aucune série pour l'instant : les muscles se colorent au fil de la séance.</Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  haut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, paddingHorizontal: espace.e2, paddingTop: espace.e4, paddingBottom: espace.e1 },
  retour: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  mannequin: { height: 300, paddingHorizontal: espace.e4 },
  ligne: { flexDirection: 'row', alignItems: 'baseline', gap: espace.e2 },
  piste: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barre: { height: 8, borderRadius: 4 },
});
