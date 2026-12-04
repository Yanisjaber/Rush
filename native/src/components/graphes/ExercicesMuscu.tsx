import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { BaseSerie, ValeursSerieBase } from '@/data/acces/api';
import type { SerieForce } from '@/data/types';
import { brutDe, brutSuivante, prochainNumero, reposMesure, validerSerie, type BrutSerie } from '@/data/sports/edition-serie';
import { formatDateLongue, formatNombre } from '@/data/outils/format';
import { bilanExercice } from '@/data/sports/progression-exercice';
import { chronoRepos, reposMoyen, reposParle, texteRepos } from '@/data/sports/repos';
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
  /** De quoi modifier le carnet (ajouter, modifier, supprimer une série ; chaque action renvoie '' si c'est enregistré, sinon l'erreur). Sans lui, le carnet est en lecture seule. */
  edition?: {
    ajouter: (base: BaseSerie, v: ValeursSerieBase) => Promise<string>;
    modifier: (id: string, v: ValeursSerieBase) => Promise<string>;
    supprimer: (id: string) => Promise<string>;
  };
}

const kg = (v: number) => `${formatNombre(Math.round(v * 100) / 100)} kg`;

/** Une valeur du tableau posée sur une petite pastille (un fond un peu plus clair que la carte) ; `colonne` garde la largeur de la colonne. */
function Valeur({ colonne, couleurTexte, children }: { colonne: object; couleurTexte: string; children: string | number }) {
  const p = usePalette();
  return (
    <View style={[colonne, styles.celluleValeur]}>
      <View style={[styles.valeur, { backgroundColor: p.surface2 }]}>
        <Text style={[typo.petit, { color: couleurTexte, fontVariant: ['tabular-nums'] }]}>{children}</Text>
      </View>
    </View>
  );
}

type ChampSerie = keyof BrutSerie;

// Dans un champ de saisie, l'interligne du style « petit » (20 pt) décale le texte vers le bas : on le retire pour que le chiffre reste centré comme dans la pastille.
const { lineHeight: _interligne, ...champTypo } = typo.petit;

/** Mode Modifier : la même pastille, mais on la touche et elle devient un champ sur place ; en quittant le champ (touche « OK » du clavier ou autre pastille), la valeur est enregistrée. */
function ValeurEditable({ colonne, couleurTexte, texte, brut, etiquette, couleur, onEnregistrer }: { colonne: object; couleurTexte: string; texte: string; brut: string; etiquette: string; couleur: string; onEnregistrer: (saisie: string) => Promise<string> }) {
  const p = usePalette();
  const [edition, setEdition] = useState(false);
  const [saisie, setSaisie] = useState(brut);
  const [enCours, setEnCours] = useState(false);
  const termine = useRef(false); // « OK » puis perte du focus : on n'enregistre qu'une fois
  const fin = async () => {
    if (termine.current) return;
    termine.current = true;
    setEdition(false);
    if (saisie.trim() === brut.trim()) return;
    setEnCours(true);
    const msg = await onEnregistrer(saisie);
    setEnCours(false);
    if (msg) Alert.alert('Série non enregistrée', msg);
  };
  return (
    <View style={[colonne, styles.celluleValeur]}>
      {edition ? (
        <TextInput
          value={saisie}
          onChangeText={setSaisie}
          onBlur={fin}
          onSubmitEditing={fin}
          autoFocus
          selectTextOnFocus
          keyboardType="numbers-and-punctuation"
          returnKeyType="done"
          maxLength={7}
          accessibilityLabel={etiquette}
          style={[champTypo, styles.champValeur, { color: p.texte, backgroundColor: p.fond, borderColor: couleur }]}
        />
      ) : (
        <Pressable
          onPress={() => { termine.current = false; setSaisie(brut); setEdition(true); }}
          disabled={enCours}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
          accessibilityRole="button"
          accessibilityLabel={`${etiquette} : ${texte}. Toucher pour modifier`}
          style={({ pressed }) => [styles.valeur, { backgroundColor: p.surface2, borderColor: p.contourChamp, borderWidth: StyleSheet.hairlineWidth }, pressed && { opacity: 0.6 }]}
        >
          {enCours ? <ActivityIndicator size="small" color={p.texteDoux} /> : <Text style={[typo.petit, { color: couleurTexte, fontVariant: ['tabular-nums'] }]}>{texte}</Text>}
        </Pressable>
      )}
    </View>
  );
}

function Etoile({ couleur }: { couleur: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" accessible={false}>
      <Path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill={couleur} stroke={couleur} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

export function ExercicesMuscu({ series, chargement, erreur, couleur, historique = [], idSeance = null, isoSeance = '', edition }: Props) {
  const p = usePalette();
  const router = useRouter();
  // Mode modification : le bouton du titre affiche RIR et Repos, une poubelle par série, et chaque pastille devient touchable pour corriger sa valeur.
  const [modif, setModif] = useState(false);
  const [ajoutEnCours, setAjoutEnCours] = useState(false);
  // Le chrono de repos : l'heure de la dernière série validée à l'écran, par exercice. Le repos de la série suivante, c'est le temps écoulé depuis.
  const [tops, setTops] = useState<Record<string, number>>({});
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const chronoActif = modif && Object.keys(tops).length > 0;
  useEffect(() => {
    if (!chronoActif) return;
    const t = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(t);
  }, [chronoActif]);

  const groupes = new Map<string, SerieForce[]>();
  for (const s of series) {
    const cle = `${s.position}:${s.exercise_key}`;
    groupes.set(cle, [...(groupes.get(cle) ?? []), s]);
  }
  const iso = (l: SerieForce[]) => isoSeance || String(l[0].date).slice(0, 10);
  const modifiable = !!edition && !!idSeance && !chargement && !erreur && series.length > 0;

  return <View style={{ gap: espace.e3 }}>
    <View style={styles.titreLigne}>
      <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte, flex: 1 }]}>Détail de la séance</Text>
      {modifiable ? (
        <Pressable
          onPress={() => setModif((m) => !m)}
          accessibilityRole="button"
          accessibilityState={{ selected: modif }}
          accessibilityLabel={modif ? 'Terminer la modification du carnet' : 'Modifier le carnet de la séance'}
          style={({ pressed }) => [styles.boutonModif, { borderColor: modif ? couleur : p.contourChamp, backgroundColor: modif ? couleur : 'transparent' }, pressed && { opacity: 0.6 }]}
        >
          <Text style={[typo.petit, { color: modif ? p.encreSurCouleur : p.texte, fontWeight: '600' }]}>{modif ? 'Terminé' : 'Modifier'}</Text>
        </Pressable>
      ) : null}
    </View>
    {chargement ? <ActivityIndicator color={p.texteDoux} /> : erreur ? <Text accessibilityRole="alert" style={[typo.corps, { color: p.danger }]}>{erreur}</Text> : !series.length ? <Text style={[typo.corps, { color: p.texteMuet }]}>Aucune série enregistrée pour cette activité.</Text> : [...groupes.entries()].map(([cle, lignes]) => {
      const avecRir = modif || lignes.some((s) => s.rir != null);
      const avecRepos = modif || lignes.some((s) => s.rest_s != null);
      const moyenneRepos = reposMoyen(lignes);
      const bilan = bilanExercice(lignes, historique, lignes[0].exercise_key, idSeance, iso(lignes));
      const ecart = bilan.ecartCharge;
      const pastille = ecart != null && ecart !== 0 ? (ecart > 0 ? `▲ +${formatNombre(ecart)} kg` : `▼ −${formatNombre(Math.abs(ecart))} kg`) : null;
      const labelEcart = ecart != null && ecart !== 0 ? `Charge max ${ecart > 0 ? 'en hausse' : 'en baisse'} de ${formatNombre(Math.abs(ecart))} kilos par rapport à ta séance du ${bilan.derniereIso ? formatDateLongue(bilan.derniereIso) : 'dernière fois'}` : '';
      const reposEnCours = modif ? reposMesure(tops[cle], maintenant) : null;
      const numeroSuivant = prochainNumero(lignes);
      const baseSerie = (): BaseSerie => ({ activity_id: String(idSeance), date: iso(lignes), exercise_key: lignes[0].exercise_key, exercise_name: lignes[0].exercise_name, muscle_group: lignes[0].muscle_group, position: lignes[0].position, set_no: numeroSuivant ?? 60 });
      const ajouterUneSerie = async () => {
        if (ajoutEnCours || numeroSuivant == null) return;
        // La nouvelle série reprend la précédente (poids, répétitions) et le repos mesuré par le chrono ; on la règle ensuite en touchant ses pastilles
        const v = validerSerie(brutSuivante(lignes, reposMesure(tops[cle], Date.now())));
        if (!v.ok) return Alert.alert('Série non ajoutée', v.erreur);
        setAjoutEnCours(true);
        const msg = await edition!.ajouter(baseSerie(), { reps: v.reps, weight_kg: v.weight_kg, rir: v.rir, rest_s: v.rest_s });
        setAjoutEnCours(false);
        if (msg) return Alert.alert('Série non ajoutée', msg);
        setTops((t) => ({ ...t, [cle]: Date.now() }));
        setMaintenant(Date.now());
      };
      const enregistrer = (s: SerieForce, champ: ChampSerie) => async (saisie: string): Promise<string> => {
        const r = validerSerie({ ...brutDe(s), [champ]: saisie });
        if (!r.ok) return r.erreur;
        return edition!.modifier(s.id, { reps: r.reps, weight_kg: r.weight_kg, rir: r.rir, rest_s: r.rest_s });
      };
      const supprimer = (s: SerieForce, numero: number) => Alert.alert(`Supprimer la série ${numero} ?`, 'Elle disparaît du carnet de cette séance.', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: async () => { const msg = await edition!.supprimer(s.id); if (msg) Alert.alert('Série non supprimée', msg); } },
      ]);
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
          {reposEnCours != null ? <View accessible accessibilityLabel={`Repos en cours : ${reposParle(reposEnCours)}`} style={[styles.pastille, { backgroundColor: p.surface2 }]}><Text style={[typo.petit, { color: p.texteDoux, fontVariant: ['tabular-nums'] }]}>repos {chronoRepos(reposEnCours)}</Text></View> : null}
          {!modif && pastille ? <View accessible accessibilityLabel={labelEcart} style={[styles.pastille, { backgroundColor: ecart! > 0 ? p.ok + '26' : p.surface2 }]}><Text style={[typo.micro, { color: ecart! > 0 ? p.ok : p.texteDoux }]}>{pastille}</Text></View> : null}
          {!modif && bilan.record ? <View accessible accessibilityLabel={`Record : 1RM estimé de ${formatNombre(Math.round(bilan.rm))} kilos, ancien record ${formatNombre(Math.round(bilan.ancienRm ?? 0))}`} style={[styles.pastille, { backgroundColor: p.record }]}><Text style={[typo.micro, { color: p.encreSurCouleur, letterSpacing: 1 }]}>RECORD</Text></View> : null}
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M9 5l7 7-7 7" stroke={p.texteDoux} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
        <View style={[styles.ligne, { backgroundColor: p.surface, borderTopColor: p.trait, borderTopWidth: StyleSheet.hairlineWidth }]}>
          <Text style={[typo.micro, styles.cSerie, { color: p.texteDoux }]}>Série</Text>
          <Text style={[typo.micro, styles.cReps, { color: p.texteDoux }]}>Rép.</Text>
          <Text style={[typo.micro, styles.cPoids, { color: p.texteDoux }]}>Poids</Text>
          {modif ? null : <Text style={[typo.micro, styles.cVolume, { color: p.texteDoux }]}>Volume</Text>}
          {avecRir ? <Text style={[typo.micro, modif ? styles.cRirEdit : styles.cRir, { color: p.texteDoux }]}>RIR</Text> : null}
          {avecRepos ? <Text style={[typo.micro, modif ? styles.cReposEdit : styles.cRepos, { color: p.texteDoux }]}>Repos</Text> : null}
          {modif ? <View style={styles.cAction} /> : null}
        </View>
        {lignes.map((s, i) => {
          const meilleure = !modif && bilan.record && i === bilan.indexMeilleure;
          const volume = Math.round(Number(s.weight_kg) * Number(s.reps));
          const contenu = <>
            <View style={[styles.cSerie, styles.centre]}>
              {meilleure ? <Etoile couleur={p.record} /> : null}
              <Text style={[typo.petit, { color: p.texte, fontVariant: ['tabular-nums'] }, meilleure && { fontWeight: '700' }]}>{i + 1}</Text>
            </View>
            {modif ? <ValeurEditable colonne={styles.cReps} couleurTexte={p.texte} texte={String(s.reps)} brut={brutDe(s).reps} etiquette={`Répétitions de la série ${i + 1}`} couleur={couleur} onEnregistrer={enregistrer(s, 'reps')} /> : <Valeur colonne={styles.cReps} couleurTexte={p.texte}>{s.reps}</Valeur>}
            {modif ? <ValeurEditable colonne={styles.cPoids} couleurTexte={p.texte} texte={`${formatNombre(s.weight_kg)} kg`} brut={brutDe(s).poids} etiquette={`Poids de la série ${i + 1}, en kilos`} couleur={couleur} onEnregistrer={enregistrer(s, 'poids')} /> : <Valeur colonne={styles.cPoids} couleurTexte={p.texte}>{`${formatNombre(s.weight_kg)} kg`}</Valeur>}
            {modif ? null : <Text style={[typo.petit, styles.cVolume, { color: p.texteDoux }]}>{volume > 0 ? kg(volume) : '—'}</Text>}
            {avecRir ? (modif ? <ValeurEditable colonne={styles.cRirEdit} couleurTexte={p.texte} texte={String(s.rir ?? '—')} brut={brutDe(s).rir} etiquette={`Répétitions en réserve de la série ${i + 1}`} couleur={couleur} onEnregistrer={enregistrer(s, 'rir')} /> : <Valeur colonne={styles.cRir} couleurTexte={p.texte}>{s.rir ?? '—'}</Valeur>) : null}
            {avecRepos ? (modif ? <ValeurEditable colonne={styles.cReposEdit} couleurTexte={p.texteDoux} texte={texteRepos(s.rest_s) ?? '—'} brut={brutDe(s).repos} etiquette={`Repos avant la série ${i + 1}, en secondes ou minutes deux-points secondes`} couleur={couleur} onEnregistrer={enregistrer(s, 'repos')} /> : <Valeur colonne={styles.cRepos} couleurTexte={p.texteDoux}>{texteRepos(s.rest_s) ?? '—'}</Valeur>) : null}
            {modif ? <View style={[styles.cAction, styles.centre]}><Pressable onPress={() => supprimer(s, i + 1)} accessibilityRole="button" accessibilityLabel={`Supprimer la série ${i + 1}`} hitSlop={4} style={({ pressed }) => [styles.poubelle, pressed && { opacity: 0.6 }]}><Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" stroke={p.danger} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg></Pressable></View> : null}
          </>;
          const etiquette = `Série ${i + 1}, ${s.reps} répétitions, ${formatNombre(s.weight_kg)} kilogrammes${!modif && volume > 0 ? `, volume ${formatNombre(volume)} kilogrammes` : ''}${s.rest_s != null ? `, repos avant la série ${reposParle(s.rest_s)}` : ''}${s.rir != null ? `, RIR ${s.rir}` : ''}${meilleure ? ', série du record' : ''}`;
          const styleLigne = [styles.ligne, { borderTopColor: p.trait, borderTopWidth: StyleSheet.hairlineWidth }, meilleure && { backgroundColor: p.record + '26' }];
          return <View key={s.id} accessible={!modif} accessibilityLabel={modif ? undefined : etiquette} style={styleLigne}>{contenu}</View>;
        })}
        {modif ? (
          numeroSuivant == null
            ? <Text style={[typo.petit, { color: p.texteMuet, padding: espace.e3 }]}>60 séries au maximum pour un exercice.</Text>
            : <Pressable onPress={ajouterUneSerie} disabled={ajoutEnCours} accessibilityRole="button" accessibilityLabel={`Ajouter une série à ${lignes[0].exercise_name || lignes[0].exercise_key}`} style={({ pressed }) => [styles.ajout, { borderTopColor: p.trait }, pressed && { opacity: 0.6 }]}>
              {ajoutEnCours ? <ActivityIndicator size="small" color={p.texteDoux} /> : <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M12 5v14M5 12h14" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" /></Svg>}
              <Text style={[typo.petit, { color: p.texte, fontWeight: '600' }]}>Ajouter une série</Text>
            </Pressable>
        ) : null}
        {modif ? null : <View accessible accessibilityLabel={`Total : ${bilan.series} séries, ${bilan.reps} répétitions${bilan.volume > 0 ? `, ${formatNombre(bilan.volume)} kilogrammes` : ''}${moyenneRepos != null ? `, repos moyen ${reposParle(moyenneRepos)}` : ''}`} style={[styles.ligne, styles.total, { backgroundColor: p.surface, borderTopColor: p.traitFort }]}>
          <Text style={[typo.micro, styles.cSerie, { color: p.texteDoux }]}>TOTAL</Text>
          <Text style={[typo.petit, styles.cReps, { color: p.texte, fontWeight: '700' }]}>{bilan.reps}</Text>
          <Text style={[typo.petit, styles.cPoids, { color: p.texteDoux }]}>{bilan.series} série{bilan.series > 1 ? 's' : ''}</Text>
          <Text style={[typo.petit, styles.cVolume, { color: p.texte, fontWeight: '700' }]}>{bilan.volume > 0 ? kg(bilan.volume) : '—'}</Text>
          {avecRir ? <View style={styles.cRir} /> : null}
          {avecRepos ? <Text style={[typo.petit, styles.cRepos, { color: p.texteDoux }]}>{moyenneRepos != null ? `moy. ${texteRepos(moyenneRepos)}` : ''}</Text> : null}
        </View>}
      </View>;
    })}
  </View>;
}
const styles = StyleSheet.create({
  carte: { borderRadius: rayon.base, borderWidth: 1, overflow: 'hidden' },
  poubelle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  champValeur: { minWidth: 52, height: 32, borderWidth: 2, borderRadius: 12, textAlign: 'center', paddingHorizontal: 6, paddingVertical: 0, textAlignVertical: 'center', fontVariant: ['tabular-nums'] },
  celluleValeur: { alignItems: 'center', justifyContent: 'center' },
  valeur: { minHeight: 24, borderRadius: 12, paddingHorizontal: 8, justifyContent: 'center' },
  titreLigne: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  boutonModif: { minHeight: 44, minWidth: 44, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  ajout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, borderTopWidth: StyleSheet.hairlineWidth },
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
  cRirEdit: { flex: 0.8, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cReposEdit: { flex: 1.1, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cAction: { flex: 0.9 },
  cRir: { flex: 0.7, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
