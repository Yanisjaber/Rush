import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { ValeursSerieBase } from '@/data/acces/api';
import { brutDe, validerSerie, type BrutSerie } from '@/data/sports/edition-serie';
import { formatNombre } from '@/data/outils/format';
import { chronoRepos, texteRepos } from '@/data/sports/repos';
import type { ExerciceSeance } from '@/data/sports/seance-directe';
import type { SerieForce } from '@/data/types';
import { espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { Valeur, ValeurEditable, type ChampSerie } from './PastillesCarnet';
import { ValeurRepos } from './ValeurRepos';

// Le tableau de l'exercice en cours dans l'enregistreur : les séries déjà faites (toutes modifiables en touchant leur pastille, avec la poubelle) puis,
// en dernière ligne, la série prévue : celle que le gros bouton « Série faite » va enregistrer. Ses pastilles se corrigent avant de valider.
interface Props {
  exercice: ExerciceSeance;
  lignes: SerieForce[];
  couleur: string;
  brouillon: BrutSerie;
  /** Corrige une pastille de la série prévue ; renvoie '' si la valeur est bonne, sinon l'erreur. */
  onBrouillon: (champ: ChampSerie, saisie: string) => string;
  /** Le numéro de la série prévue ; null si l'exercice a déjà 60 séries. */
  numeroSuivant: number | null;
  /** Les champs que tu as déjà touchés sur la série à faire : les autres sont des valeurs proposées (celles de la dernière séance), affichées en gris. */
  saisis: ChampSerie[];
  /** La récupération qui court, en secondes (null avant la première série). */
  recup: number | null;
  onModifier: (id: string, v: ValeursSerieBase) => Promise<string>;
  onSupprimer: (id: string) => Promise<string>;
}

export function CarnetDirect({ exercice, lignes, couleur, brouillon, onBrouillon, numeroSuivant, saisis, recup, onModifier, onSupprimer }: Props) {
  const p = usePalette();
  const enregistrer = (s: SerieForce, champ: ChampSerie) => async (saisie: string): Promise<string> => {
    const r = validerSerie({ ...brutDe(s), [champ]: saisie });
    if (!r.ok) return r.erreur;
    return onModifier(s.id, { reps: r.reps, weight_kg: r.weight_kg, rir: r.rir, rest_s: r.rest_s });
  };
  const supprimer = (s: SerieForce, numero: number) =>
    Alert.alert(`Supprimer la série ${numero} ?`, 'Elle disparaît de la séance.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { const msg = await onSupprimer(s.id); if (msg) Alert.alert('Série non supprimée', msg); } },
    ]);
  // Une valeur proposée (pas encore touchée) est en gris ; dès qu'on la corrige, elle devient du texte normal
  const teinte = (champ: ChampSerie) => (saisis.includes(champ) ? p.texte : p.texteDoux);
  const brutPrevu = validerSerie({ ...brouillon, repos: '' });
  return (
    <View style={[styles.carte, { borderColor: p.trait, backgroundColor: p.surface }]}>
      <View style={styles.entete}>
        <View style={[styles.accent, { backgroundColor: couleur }]} />
        <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{exercice.nom}</Text>
        {recup != null ? (
          <View accessible accessibilityLabel={`Récupération en cours : ${Math.floor(recup / 60)} minutes ${recup % 60} secondes`} style={[styles.pastille, { backgroundColor: p.surface2 }]}>
            <Text style={[typo.petit, { color: p.texteDoux, fontVariant: ['tabular-nums'] }]}>récup {chronoRepos(recup)}</Text>
          </View>
        ) : null}
      </View>
      <View style={[styles.ligne, styles.interne]}>
        <Text style={[typo.micro, styles.cSerie, { color: p.texteDoux }]}>Série</Text>
        <Text style={[typo.micro, styles.cReps, { color: p.texteDoux }]}>Rép.</Text>
        <Text style={[typo.micro, styles.cPoids, { color: p.texteDoux }]}>Poids</Text>
        <Text style={[typo.micro, styles.cRir, { color: p.texteDoux }]}>RIR</Text>
        <Text style={[typo.micro, styles.cRecup, { color: p.texteDoux }]}>Récup.</Text>
        <View style={styles.cAction} />
      </View>
      {lignes.map((s, i) => (
        <View key={s.id} style={[styles.ligne, styles.interne, { minHeight: 52 }]}>
          <Text style={[typo.corpsFort, styles.cSerie, { color: p.ok, fontVariant: ['tabular-nums'] }]}>{i + 1}</Text>
          <ValeurEditable colonne={styles.cReps} couleurTexte={p.texte} texte={String(s.reps)} brut={brutDe(s).reps} etiquette={`Répétitions de la série ${i + 1}`} couleur={couleur} onEnregistrer={enregistrer(s, 'reps')} />
          <ValeurEditable colonne={styles.cPoids} couleurTexte={p.texte} texte={`${formatNombre(s.weight_kg)} kg`} brut={brutDe(s).poids} etiquette={`Poids de la série ${i + 1}, en kilos`} couleur={couleur} onEnregistrer={enregistrer(s, 'poids')} />
          <ValeurEditable colonne={styles.cRir} couleurTexte={p.texte} texte={String(s.rir ?? '—')} brut={brutDe(s).rir} etiquette={`Répétitions en réserve de la série ${i + 1}`} couleur={couleur} onEnregistrer={enregistrer(s, 'rir')} />
          <ValeurRepos colonne={styles.cRecup} couleurTexte={p.texteDoux} texte={texteRepos(s.rest_s) ?? '—'} reposS={s.rest_s} numero={i + 1} couleur={couleur} onEnregistrer={enregistrer(s, 'repos')} />
          <View style={[styles.cAction, styles.centre]}>
            <Pressable onPress={() => supprimer(s, i + 1)} accessibilityRole="button" accessibilityLabel={`Supprimer la série ${i + 1}`} hitSlop={4} style={({ pressed }) => [styles.poubelle, pressed && { opacity: 0.6 }]}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" stroke={p.danger} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
            </Pressable>
          </View>
        </View>
      ))}
      {numeroSuivant != null ? (
        <View style={[styles.ligne, styles.interne, styles.encours, { backgroundColor: p.surface2 }]}>
          <Text style={[typo.corpsFort, styles.cSerie, { color: couleur, fontVariant: ['tabular-nums'] }]}>{numeroSuivant}</Text>
          <ValeurEditable colonne={styles.cReps} couleurTexte={teinte('reps')} texte={brouillon.reps || '—'} brut={brouillon.reps} etiquette={`Répétitions de la série prévue ${numeroSuivant}`} couleur={couleur} onEnregistrer={async (t) => onBrouillon('reps', t)} />
          <ValeurEditable colonne={styles.cPoids} couleurTexte={teinte('poids')} texte={`${brouillon.poids || '0'} kg`} brut={brouillon.poids} etiquette={`Poids de la série prévue ${numeroSuivant}, en kilos`} couleur={couleur} onEnregistrer={async (t) => onBrouillon('poids', t)} />
          <ValeurEditable colonne={styles.cRir} couleurTexte={teinte('rir')} texte={brouillon.rir || '—'} brut={brouillon.rir} etiquette={`Répétitions en réserve de la série prévue ${numeroSuivant}`} couleur={couleur} onEnregistrer={async (t) => onBrouillon('rir', t)} />
          <Valeur colonne={styles.cRecup} couleurTexte={p.texteMuet}>—</Valeur>
          <View style={styles.cAction} />
        </View>
      ) : (
        <Text style={[typo.petit, { color: p.texteMuet, padding: espace.e3 }]}>60 séries au maximum pour un exercice.</Text>
      )}
      {numeroSuivant != null && !brutPrevu.ok ? <Text accessibilityRole="alert" style={[typo.petit, { color: p.danger, paddingHorizontal: espace.e3, paddingBottom: espace.e2 }]}>{brutPrevu.erreur}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.carte, borderWidth: 1, overflow: 'hidden', paddingBottom: espace.e2 },
  // Les lignes du tableau : un peu de marge sur les côtés, pas de filets (l'air sépare les séries)
  interne: { marginHorizontal: espace.e2 },
  // La ligne de la série à faire : surlignée, aux coins arrondis
  encours: { minHeight: 56, borderRadius: rayon.carte },
  entete: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, padding: espace.e3 },
  accent: { width: 4, height: 22, borderRadius: 2 },
  pastille: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  ligne: { flexDirection: 'row', alignItems: 'center', minHeight: 40 },
  centre: { alignItems: 'center', justifyContent: 'center' },
  poubelle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  cSerie: { flex: 0.7, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cReps: { flex: 1, textAlign: 'center' },
  cPoids: { flex: 1.2, textAlign: 'center' },
  cRir: { flex: 0.8, textAlign: 'center' },
  cRecup: { flex: 1.1, textAlign: 'center' },
  cAction: { flex: 0.9 },
});
