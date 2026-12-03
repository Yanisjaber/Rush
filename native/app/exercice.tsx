import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CourbeSeancesExercice, type MesureExercice } from '@/components/graphes/CourbeSeancesExercice';
import { MenuMesure } from '@/components/menus/MenuMesure';
import { SelecteurSegments } from '@/components/ui/SelecteurSegments';
import { recordsExercice } from '@/data/bilan/records-muscu';
import { formatDateCourte, formatNombre } from '@/data/outils/format';
import { seancesExercice } from '@/data/sports/historique-exercice';
import { useHistoriqueExercices } from '@/hooks/useHistoriqueExercices';
import { espace, rayon } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La page détail d'un exercice (on y arrive en touchant sa carte dans le détail d'une séance de musculation) : deux onglets.
// Records : un bouton-menu (charge max, 1RM, volume de séance) qui change à la fois le record, la courbe des 8 dernières séances (qu'on fait glisser pour remonter) et le classement ;
// Historique : chaque séance, avec l'écart de charge et les records.
type Onglet = 'records' | 'historique';

const MESURES: { cle: MesureExercice; titre: string }[] = [
  { cle: 'poids', titre: 'Charge max' },
  { cle: 'rm', titre: '1RM estimé' },
  { cle: 'volume', titre: 'Volume de séance' },
];

const kg = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','));
/** La valeur d'un record, comme elle s'écrit : la charge avec sa virgule, le reste arrondi avec ses espaces. */
const valeurTexte = (mesure: MesureExercice, v: number) => (mesure === 'poids' ? kg(v) : formatNombre(v));
const dateLongueAnnee = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Exercice() {
  const p = usePalette();
  const router = useRouter();
  const bas = useSafeAreaInsets().bottom;
  const { cle, nom } = useLocalSearchParams<{ cle: string; nom?: string }>();
  const cleExo = String(cle ?? '');
  const { series, chargement, erreur } = useHistoriqueExercices(cleExo ? [cleExo] : []);
  const [onglet, setOnglet] = useState<Onglet>('records');
  const [mesure, setMesure] = useState<MesureExercice>('rm');
  const couleur = couleurSport(p, 'muscu');

  const records = useMemo(() => recordsExercice(series, cleExo), [series, cleExo]);
  const seances = useMemo(() => seancesExercice(series, cleExo), [series, cleExo]);
  const nomExo = series.find((s) => s.exercise_key === cleExo)?.exercise_name || nom || cleExo;
  const ouvrirSeance = (id: string | null) => id && router.push({ pathname: '/seance', params: { id } });
  const choix = MESURES.find((m) => m.cle === mesure) ?? MESURES[1];
  const classement = records[mesure];
  const record = classement.top[0];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.fond }} contentContainerStyle={[styles.page, { paddingBottom: bas + espace.e5 }]} showsVerticalScrollIndicator={false}>
      <View accessible accessibilityRole="header" accessibilityLabel={`${nomExo}${seances.length ? `, ${seances.length} séances` : ''}`}>
        <Text style={[typo.titre2, { color: p.texte }]}>{nomExo}</Text>
        {seances.length ? <Text style={[typo.petit, { color: p.texteDoux }]}>{seances.length} séance{seances.length > 1 ? 's' : ''} · depuis le {dateLongueAnnee(seances[0].iso)}</Text> : null}
      </View>

      <SelecteurSegments options={[{ cle: 'records', libelle: 'Records' }, { cle: 'historique', libelle: 'Historique' }]} choix={onglet} onChoix={(c) => setOnglet(c as Onglet)} />

      {chargement ? (
        <ActivityIndicator color={p.texteDoux} style={{ marginTop: espace.e5 }} />
      ) : erreur ? (
        <Text accessibilityRole="alert" style={[typo.corps, { color: p.danger }]}>{erreur}</Text>
      ) : !seances.length ? (
        <Text style={[typo.corps, { color: p.texteMuet }]}>Aucune série avec une charge pour cet exercice : pas de record à montrer.</Text>
      ) : onglet === 'records' ? (
        <>
          {/* Le record à gauche et, sur la même ligne, le bouton-menu d'Apple à droite (les trois mesures) : pas de ligne à moitié vide */}
          <View style={styles.ligneRecord}>
            <View accessible accessibilityLabel={`Record de ${choix.titre} : ${record ? `${valeurTexte(mesure, record.valeur)} ${classement.unite}, ${formatDateCourte(record.iso)}${record.detail ? `, ${record.detail}` : ''}` : 'aucune donnée'}`} style={styles.record}>
              <Text style={[typo.micro, { color: p.texteDoux }]}>RECORD</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.grand, { color: p.record }]}>{record ? valeurTexte(mesure, record.valeur) : '—'}<Text style={[typo.corps, { color: p.texteDoux, fontFamily: police.texte500 }]}> {record ? classement.unite : ''}</Text></Text>
              {record ? <Text numberOfLines={1} style={[typo.petit, { color: p.texteDoux }]}>{formatDateCourte(record.iso)}{record.detail ? ` · ${record.detail}` : ''}</Text> : null}
            </View>
            <MenuMesure etiquette="Mesure" valeur={mesure} options={MESURES.map((m) => ({ cle: m.cle, nom: m.titre }))} onChoisir={(c) => setMesure(c as MesureExercice)} />
          </View>

          <View style={[styles.bloc, { backgroundColor: p.surface }]}>
            <Text style={[typo.micro, { color: p.texteDoux }]}>ÉVOLUTION · {choix.titre.toUpperCase()}</Text>
            <CourbeSeancesExercice seances={seances} mesure={mesure} libelle={choix.titre} unite={classement.unite} couleur={couleur} />
            <View style={styles.legende}>
              <View style={[styles.point, { backgroundColor: p.record }]} /><Text style={[typo.micro, { color: p.texteDoux }]}>Record battu</Text>
              <View style={[styles.point, { backgroundColor: p.texteMuet, marginLeft: espace.e3 }]} /><Text style={[typo.micro, { color: p.texteDoux }]}>Séance normale</Text>
            </View>
          </View>

          <Text style={[typo.micro, { color: p.texteDoux, marginTop: espace.e2 }]}>CLASSEMENT DES SÉANCES</Text>
          <View>
            {classement.top.slice(0, 10).map((e, i) => (
              <Pressable
                key={`${e.iso}-${e.id ?? i}`}
                disabled={!e.id}
                onPress={() => ouvrirSeance(e.id)}
                accessibilityRole={e.id ? 'button' : 'text'}
                accessibilityLabel={`${i + 1}, ${formatDateCourte(e.iso)}${e.detail ? `, ${e.detail}` : ''}, ${valeurTexte(mesure, e.valeur)} ${classement.unite}`}
                style={({ pressed }) => [styles.rang, { borderTopColor: p.trait, opacity: pressed ? 0.6 : 1 }]}
              >
                <Text style={[styles.numero, { color: i === 0 ? p.texte : p.texteDoux }]}>{i + 1}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[typo.petit, { color: p.texte, fontFamily: police.texte600 }]}>{formatDateCourte(e.iso)}</Text>
                  {e.detail ? <Text style={[typo.micro, { color: p.texteDoux }]}>{e.detail}</Text> : null}
                </View>
                <Text style={[typo.titre3, { color: i === 0 ? p.texte : p.texteDoux, fontVariant: ['tabular-nums'] }]}>{valeurTexte(mesure, e.valeur)} <Text style={[typo.petit, { color: p.texteDoux }]}>{classement.unite}</Text></Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <View style={{ gap: espace.e2 }}>
          {[...seances].reverse().map((s, i) => (
            <Pressable
              key={`${s.iso}-${s.id ?? i}`}
              disabled={!s.id}
              onPress={() => ouvrirSeance(s.id)}
              accessibilityRole={s.id ? 'button' : 'text'}
              accessibilityLabel={`${formatDateCourte(s.iso)}${s.record ? ', record' : ''}, ${s.series.map((x) => `${x.reps} fois ${kg(x.poids)} kilos`).join(', ')}${s.rm > 0 ? `, 1RM estimé ${formatNombre(s.rm)} kilos` : ''}${s.ecart ? `, ${s.ecart > 0 ? 'en hausse' : 'en baisse'} de ${kg(Math.abs(s.ecart))} kilos` : ''}`}
              style={({ pressed }) => [styles.seance, { backgroundColor: p.surface, borderColor: s.record ? p.record : p.trait, borderWidth: s.record ? 2 : 1, opacity: pressed ? 0.7 : 1 }]}
            >
              <View style={styles.entete}>
                <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{formatDateCourte(s.iso)}</Text>
                {s.record ? <View style={[styles.badge, { backgroundColor: p.record }]}><Text style={[typo.micro, { color: p.encreSurCouleur, letterSpacing: 1 }]}>RECORD</Text></View> : null}
              </View>
              <Text style={[typo.petit, { color: p.texte }]}>{s.series.map((x) => `${x.reps} × ${kg(x.poids)}`).join(' · ')}</Text>
              <View style={styles.entete}>
                {s.rm > 0 ? <Text style={[typo.micro, { color: p.texteDoux }]}>1RM {formatNombre(s.rm)} kg</Text> : null}
                {s.ecart ? <Text style={[typo.micro, { color: s.ecart > 0 ? p.ok : p.texteDoux, fontFamily: police.texte600 }]}>{s.ecart > 0 ? '▲ +' : '▼ −'}{kg(Math.abs(s.ecart))} kg</Text> : s.ecart === 0 ? <Text style={[typo.micro, { color: p.texteMuet }]}>= pareil</Text> : null}
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: espace.e4, gap: espace.e3 },
  ligneRecord: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: espace.e3 },
  record: { flex: 1, minWidth: 0, gap: 2 },
  grand: { fontFamily: police.titre800, fontSize: 48, lineHeight: 54, fontVariant: ['tabular-nums'] },
  rang: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 52, borderTopWidth: StyleSheet.hairlineWidth },
  numero: { width: 22, fontFamily: police.titre700, fontSize: 16 },
  bloc: { borderRadius: rayon.base, padding: espace.e3, gap: espace.e2 },
  legende: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  point: { width: 10, height: 10, borderRadius: 5 },
  seance: { borderRadius: rayon.base, padding: espace.e3, gap: 4 },
  entete: { flexDirection: 'row', alignItems: 'center', gap: espace.e3 },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
});
