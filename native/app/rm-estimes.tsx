import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rmParExercice, seriesDeLAnnee, type RmExercice } from '@/data/bilan/records-muscu';
import { formatNum } from '@/data/outils/format';
import { useSeriesForceProgression } from '@/hooks/useHistoriqueProgression';
import { espace, rayon } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La page « 1RM estimés » de la musculation : une carte par exercice, avec la courbe de son 1RM (le meilleur de chaque trimestre), son 1RM de la période et le gain depuis le début.
// On y arrive par le bouton sous le classement des Records muscu, qui passe l'année choisie (« tout » pour tout l'historique).
const L_COURBE = 130;
const H_COURBE = 34;

function MiniCourbe({ points, couleur }: { points: number[]; couleur: string }) {
  if (points.length < 2) return <View style={{ height: H_COURBE }} />;
  const bas = Math.min(...points);
  const haut = Math.max(...points);
  const etendue = Math.max(1e-6, haut - bas);
  const liste = points.map((v, i) => `${(2 + (i * (L_COURBE - 4)) / (points.length - 1)).toFixed(1)},${(H_COURBE - 3 - ((v - bas) / etendue) * (H_COURBE - 6)).toFixed(1)}`).join(' ');
  return (
    <Svg width="100%" height={H_COURBE} viewBox={`0 0 ${L_COURBE} ${H_COURBE}`} preserveAspectRatio="none" accessible={false}>
      <Polyline points={liste} fill="none" stroke={couleur} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
    </Svg>
  );
}

export default function EcranRmEstimes() {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams<{ annee?: string }>();
  const annee = /^\d{4}$/.test(String(params.annee ?? '')) ? Number(params.annee) : null;
  const couleur = couleurSport(p, 'muscu');
  const carnet = useSeriesForceProgression(true);
  const exercices = useMemo(() => rmParExercice(annee ? seriesDeLAnnee(carnet.series, annee) : carnet.series), [carnet.series, annee]);

  const carte = (e: RmExercice) => {
    const gain = e.gain == null ? 'Un seul trimestre' : `${e.gain >= 0 ? '+' : '−'}${formatNum(Math.abs(e.gain), 1)} kg depuis le début`;
    return (
      <View
        key={e.cle}
        accessible
        accessibilityLabel={`${e.nom} : 1RM estimé ${formatNum(e.rm, 1)} kilos, ${gain}`}
        style={[styles.carte, { backgroundColor: p.surface, borderTopColor: couleur }]}
      >
        <Text numberOfLines={2} style={[typo.petit, { color: p.texte, fontFamily: police.texte600, minHeight: 34 }]}>
          {e.nom}
        </Text>
        <MiniCourbe points={e.points} couleur={couleur} />
        <Text style={{ fontFamily: police.titre800, fontSize: 22, lineHeight: 26, color: p.texte, fontVariant: ['tabular-nums'] }}>
          {formatNum(e.rm, 1)}
          <Text style={[typo.petit, { color: p.texteDoux }]}> kg</Text>
        </Text>
        <Text style={[typo.micro, { color: p.texteDoux }]}>{gain}</Text>
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={[styles.contenu, { paddingBottom: bas + espace.e5 }]}>
      <Text style={[typo.petit, { color: p.texteMuet }]}>
        La charge maximale que tu pourrais lever une seule fois, estimée d'après ta meilleure série de chaque exercice{annee ? ` en ${annee}` : ''}.
      </Text>
      {carnet.chargement && !carnet.series.length ? (
        <View accessible accessibilityLabel="Chargement" style={styles.attente}>
          <ActivityIndicator color={p.texteDoux} />
        </View>
      ) : exercices.length ? (
        <View style={styles.grille}>{exercices.map(carte)}</View>
      ) : (
        <Text style={[typo.corps, { color: p.texteDoux, textAlign: 'center', paddingVertical: espace.e6 }]}>Pas encore de série avec une charge{annee ? ` en ${annee}` : ''}.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenu: { padding: espace.e4, gap: espace.e4 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  carte: { width: '48.5%', borderTopWidth: 3, borderRadius: rayon.base, padding: 12, gap: 4 },
  attente: { alignItems: 'center', paddingVertical: espace.e7 },
});
