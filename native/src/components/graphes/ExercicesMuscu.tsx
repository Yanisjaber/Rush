import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { SerieForce } from '@/data/types';
import { formatDateLongue, formatNombre } from '@/data/outils/format';
import { bilanExercice } from '@/data/sports/progression-exercice';
import { reposMoyen, reposParle, texteRepos } from '@/data/sports/repos';
import { espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le carnet de la séance (page 2) : une carte par exercice, avec une ligne par série (répétitions, poids, volume), le total de l'exercice en bas,
// l'écart de charge avec la dernière fois en pastille (« ▲ +5 kg »), et, quand le 1RM estimé bat tout ce que tu avais fait avant, le badge RECORD et la série en étoile, en or (la couleur des records).
// La comparaison vient de l'historique de l'exercice (`historique`) ; sans lui (chargement, erreur), la carte s'affiche sans pastille ni record.
interface Props {
  series: SerieForce[];
  chargement: boolean;
  erreur: string;
  couleur: string;
  /** Toutes les séries du carnet pour ces exercices (la séance en cours et les suivantes sont ignorées). */
  historique?: SerieForce[];
  /** La séance affichée : pour ne pas se comparer à elle-même. */
  idSeance?: string | null;
  isoSeance?: string;
}

const kg = (v: number) => `${formatNombre(Math.round(v * 100) / 100)} kg`;

function Etoile({ couleur }: { couleur: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" accessible={false}>
      <Path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill={couleur} stroke={couleur} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

export function ExercicesMuscu({ series, chargement, erreur, couleur, historique = [], idSeance = null, isoSeance = '' }: Props) {
  const p = usePalette();
  const router = useRouter();
  const groupes = new Map<string, SerieForce[]>();
  for (const s of series) {
    const cle = `${s.position}:${s.exercise_key}`;
    groupes.set(cle, [...(groupes.get(cle) ?? []), s]);
  }
  return <View style={{ gap: espace.e3 }}>
    <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>Détail de la séance</Text>
    {chargement ? <ActivityIndicator color={p.texteDoux} /> : erreur ? <Text accessibilityRole="alert" style={[typo.corps, { color: p.danger }]}>{erreur}</Text> : !series.length ? <Text style={[typo.corps, { color: p.texteMuet }]}>Aucune série enregistrée pour cette activité.</Text> : [...groupes.entries()].map(([cle, lignes]) => {
      const avecRir = lignes.some((s) => s.rir != null);
      const avecRepos = lignes.some((s) => s.rest_s != null);
      const moyenneRepos = reposMoyen(lignes);
      const bilan = bilanExercice(lignes, historique, lignes[0].exercise_key, idSeance, isoSeance || String(lignes[0].date).slice(0, 10));
      const ecart = bilan.ecartCharge;
      const pastille = ecart != null && ecart !== 0 ? (ecart > 0 ? `▲ +${formatNombre(ecart)} kg` : `▼ −${formatNombre(Math.abs(ecart))} kg`) : null;
      const labelEcart = ecart != null && ecart !== 0 ? `Charge max ${ecart > 0 ? 'en hausse' : 'en baisse'} de ${formatNombre(Math.abs(ecart))} kilos par rapport à ta séance du ${bilan.derniereIso ? formatDateLongue(bilan.derniereIso) : 'dernière fois'}` : '';
      return <View key={cle} style={[styles.carte, { borderColor: p.trait }]}>
        {/* Toucher l'en-tête ouvre le détail de l'exercice (records, évolution, historique) */}
        <Pressable
          onPress={() => router.push({ pathname: '/exercice', params: { cle: lignes[0].exercise_key, nom: lignes[0].exercise_name || lignes[0].exercise_key } })}
          accessibilityRole="button"
          accessibilityLabel={`${lignes[0].exercise_name || lignes[0].exercise_key} : ouvrir le détail de l'exercice`}
          style={({ pressed }) => [styles.entete, pressed && { opacity: 0.6 }]}
        >
          <View style={[styles.accent, { backgroundColor: couleur }]} />
          <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{lignes[0].exercise_name || lignes[0].exercise_key}</Text>
          {pastille ? <View accessible accessibilityLabel={labelEcart} style={[styles.pastille, { backgroundColor: ecart! > 0 ? p.ok + '26' : p.surface2 }]}><Text style={[typo.micro, { color: ecart! > 0 ? p.ok : p.texteDoux }]}>{pastille}</Text></View> : null}
          {bilan.record ? <View accessible accessibilityLabel={`Record : 1RM estimé de ${formatNombre(Math.round(bilan.rm))} kilos, ancien record ${formatNombre(Math.round(bilan.ancienRm ?? 0))}`} style={[styles.pastille, { backgroundColor: p.record }]}><Text style={[typo.micro, { color: p.encreSurCouleur, letterSpacing: 1 }]}>RECORD</Text></View> : null}
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M9 5l7 7-7 7" stroke={p.texteDoux} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
        <View style={[styles.ligne, { backgroundColor: p.surface, borderTopColor: p.trait, borderTopWidth: StyleSheet.hairlineWidth }]}>
          <Text style={[typo.micro, styles.cSerie, { color: p.texteDoux }]}>Série</Text>
          <Text style={[typo.micro, styles.cReps, { color: p.texteDoux }]}>Rép.</Text>
          <Text style={[typo.micro, styles.cPoids, { color: p.texteDoux }]}>Poids</Text>
          <Text style={[typo.micro, styles.cVolume, { color: p.texteDoux }]}>Volume</Text>
          {avecRepos ? <Text style={[typo.micro, styles.cRepos, { color: p.texteDoux }]}>Repos</Text> : null}
          {avecRir ? <Text style={[typo.micro, styles.cRir, { color: p.texteDoux }]}>RIR</Text> : null}
        </View>
        {lignes.map((s, i) => {
          const meilleure = bilan.record && i === bilan.indexMeilleure;
          const volume = Math.round(Number(s.weight_kg) * Number(s.reps));
          return <View key={s.id} accessible accessibilityLabel={`Série ${s.set_no || i + 1}, ${s.reps} répétitions, ${formatNombre(s.weight_kg)} kilogrammes${volume > 0 ? `, volume ${formatNombre(volume)} kilogrammes` : ''}${s.rest_s != null ? `, repos avant la série ${reposParle(s.rest_s)}` : ''}${s.rir != null ? `, RIR ${s.rir}` : ''}${meilleure ? ', série du record' : ''}`} style={[styles.ligne, { borderTopColor: p.trait, borderTopWidth: StyleSheet.hairlineWidth }, meilleure && { backgroundColor: p.record + '26' }]}>
            <View style={[styles.cSerie, styles.centre]}>
              {meilleure ? <Etoile couleur={p.record} /> : null}
              <Text style={[typo.petit, { color: p.texte, fontVariant: ['tabular-nums'] }, meilleure && { fontWeight: '700' }]}>{s.set_no || i + 1}</Text>
            </View>
            <Text style={[typo.petit, styles.cReps, { color: p.texte }]}>{s.reps}</Text>
            <Text style={[typo.petit, styles.cPoids, { color: p.texte }]}>{formatNombre(s.weight_kg)} kg</Text>
            <Text style={[typo.petit, styles.cVolume, { color: p.texteDoux }]}>{volume > 0 ? kg(volume) : '—'}</Text>
            {avecRepos ? <Text style={[typo.petit, styles.cRepos, { color: p.texteDoux }]}>{texteRepos(s.rest_s) ?? '—'}</Text> : null}
            {avecRir ? <Text style={[typo.petit, styles.cRir, { color: p.texte }]}>{s.rir ?? '—'}</Text> : null}
          </View>;
        })}
        <View accessible accessibilityLabel={`Total : ${bilan.series} séries, ${bilan.reps} répétitions${bilan.volume > 0 ? `, ${formatNombre(bilan.volume)} kilogrammes` : ''}${moyenneRepos != null ? `, repos moyen ${reposParle(moyenneRepos)}` : ''}`} style={[styles.ligne, styles.total, { backgroundColor: p.surface, borderTopColor: p.traitFort }]}>
          <Text style={[typo.micro, styles.cSerie, { color: p.texteDoux }]}>TOTAL</Text>
          <Text style={[typo.petit, styles.cReps, { color: p.texte, fontWeight: '700' }]}>{bilan.reps}</Text>
          <Text style={[typo.petit, styles.cPoids, { color: p.texteDoux }]}>{bilan.series} série{bilan.series > 1 ? 's' : ''}</Text>
          <Text style={[typo.petit, styles.cVolume, { color: p.texte, fontWeight: '700' }]}>{bilan.volume > 0 ? kg(bilan.volume) : '—'}</Text>
          {avecRepos ? <Text style={[typo.petit, styles.cRepos, { color: p.texteDoux }]}>{moyenneRepos != null ? `moy. ${texteRepos(moyenneRepos)}` : ''}</Text> : null}
          {avecRir ? <View style={styles.cRir} /> : null}
        </View>
      </View>;
    })}
  </View>;
}
const styles = StyleSheet.create({
  carte: { borderRadius: rayon.base, borderWidth: 1, overflow: 'hidden' },
  entete: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, padding: espace.e3 },
  accent: { width: 4, height: 22, borderRadius: 2 },
  pastille: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  ligne: { flexDirection: 'row', alignItems: 'center', minHeight: 40 },
  total: { borderTopWidth: 1, minHeight: 44 },
  centre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  cSerie: { flex: 0.7, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cReps: { flex: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cPoids: { flex: 1.2, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cVolume: { flex: 1.3, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cRepos: { flex: 1, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cRir: { flex: 0.7, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
