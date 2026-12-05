import { Fragment } from 'react';
import { useEffect, useRef } from 'react';
import { Alert, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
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

// Le tableau de l'exercice en cours dans l'enregistreur : les séries déjà faites (toutes modifiables en touchant leur pastille, avec la poubelle) puis
// les lignes à faire (une ou plusieurs, valeurs proposées en gris). La coche, à gauche de la récupération, valide une ligne ; « + Ajouter une série » en ajoute une.
interface Props {
  exercice: ExerciceSeance;
  lignes: SerieForce[];
  couleur: string;
  /** Les lignes à faire (une ou plusieurs) : leur numéro, leurs valeurs proposées et les champs que tu as déjà touchés (les autres restent en gris). */
  aVenir: { numero: number; brouillon: BrutSerie; saisis: ChampSerie[] }[];
  /** Corrige une pastille d'une ligne à faire ; renvoie '' si la valeur est bonne, sinon l'erreur. */
  onBrouillon: (indice: number, champ: ChampSerie, saisie: string) => string;
  /** La coche : valide la ligne à faire (elle devient une série faite). */
  onValider: (indice: number) => void;
  /** « + Ajouter une série » : une ligne à faire de plus. */
  onAjouterSerie: () => void;
  /** Retire une ligne à faire (rien n'est enregistré). */
  onRetirerSerie: (indice: number) => void;
  /** Faux quand l'exercice a déjà 60 séries. */
  peutAjouter: boolean;
  /** Une série s'enregistre : les coches sont grisées. */
  enCours: boolean;
  /** La récupération qui court, en secondes (null avant la première série). */
  recup: number | null;
  /** La série après laquelle la récupération court (la dernière validée), ou null. */
  serieEnRepos: string | null;
  /** Le repos visé (secondes) : le minuteur décompte depuis la coche. */
  cibleRepos: number;
  onCible: (secondes: number) => void;
  /** Un record battu en direct (1RM estimé au-dessus de tout l'historique de l'exercice) : le 1RM, l'ancien et la série qui l'a fait ; sinon null. */
  record: { rm: number; ancienRm: number | null; indexMeilleure: number } | null;
  /** Décoche une série faite : elle redevient une ligne à faire. */
  /** Faux : la récupération est désactivée (ni minuteur ni temps affichés). */
  recupActive: boolean;
  onDecocher: (serie: SerieForce) => void;
  /** Toucher le nom de l'exercice : referme la carte. */
  onReplier: () => void;
  /** Les trois points : le menu de l'exercice (repos, détail, suppression). */
  onMenu: () => void;
  onModifier: (id: string, v: ValeursSerieBase) => Promise<string>;
  onSupprimer: (id: string) => Promise<string>;
}

export function CarnetDirect({ exercice, lignes, couleur, aVenir, onBrouillon, onValider, onAjouterSerie, onRetirerSerie, peutAjouter, enCours, recup, serieEnRepos, cibleRepos, onCible, record, recupActive, onDecocher, onReplier, onMenu, onModifier, onSupprimer }: Props) {
  const p = usePalette();
  // Le badge RECORD « claque » à chaque nouveau record : il grossit, rebondit, et un halo doré s'élargit puis s'efface
  const pop = useRef(new Animated.Value(record ? 1 : 0)).current;
  const halo = useRef(new Animated.Value(0)).current;
  const rmActuel = record ? Math.round(record.rm * 10) : null; // au 1/10 de kg
  const dernierRm = useRef<number | null>(rmActuel); // le record déjà montré
  useEffect(() => {
    if (rmActuel == null) { dernierRm.current = null; pop.setValue(0); return; }
    if (dernierRm.current === rmActuel) return;
    dernierRm.current = rmActuel;
    pop.setValue(0);
    halo.setValue(0);
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
      Animated.timing(halo, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [rmActuel, pop, halo]);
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
  const teinte = (saisis: ChampSerie[], champ: ChampSerie) => (saisis.includes(champ) ? p.texte : p.texteDoux);
  return (
    <View style={[styles.carte, { borderColor: p.trait, backgroundColor: p.surface }]}>
      <Pressable onPress={onReplier} accessibilityRole="button" accessibilityLabel={`${exercice.nom} : refermer`} style={styles.entete}>
        <View style={[styles.accent, { backgroundColor: couleur }]} />
        {/* Le même en-tête que la carte repliée (titre, ligne de résumé, mêmes marges) : rien ne bouge quand on ouvre ou ferme */}
        <View style={{ flex: 1 }}>
          <Text style={[typo.corpsFort, { color: p.texte }]}>{exercice.nom}</Text>
          <Text style={[typo.petit, { color: p.texteDoux }]}>{lignes.length ? `${lignes.length} série${lignes.length > 1 ? 's' : ''} · ${formatNombre(lignes.reduce((t, s) => t + Number(s.reps) * Number(s.weight_kg), 0))} kg` : 'Aucune série'}</Text>
        </View>
        {record ? (
          <View accessible accessibilityLabel={`Record battu : 1RM estimé de ${formatNombre(Math.round(record.rm))} kilos${record.ancienRm ? `, ancien record ${formatNombre(Math.round(record.ancienRm))}` : ''}`}>
            <Animated.View pointerEvents="none" style={[styles.halo, { backgroundColor: p.record, opacity: halo.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: halo.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }] }]} />
            <Animated.View style={[styles.badgeRecord, { backgroundColor: p.record, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }]}>
              <Text style={[typo.micro, { color: p.encreSurCouleur, letterSpacing: 1 }]}>RECORD</Text>
            </Animated.View>
          </View>
        ) : null}
        <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel={`Menu de ${exercice.nom}`} hitSlop={8} style={({ pressed }) => [styles.menu, pressed && { opacity: 0.6 }]}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill={p.texteDoux} accessible={false}><Circle cx={12} cy={5} r={1.8} /><Circle cx={12} cy={12} r={1.8} /><Circle cx={12} cy={19} r={1.8} /></Svg>
        </Pressable>
      </Pressable>
      <View style={[styles.ligne, styles.interne]}>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[typo.micro, styles.cSerie, { color: p.texteDoux }]}>Série</Text>
        <Text style={[typo.micro, styles.cReps, { color: p.texteDoux }]}>Rép.</Text>
        <Text style={[typo.micro, styles.cPoids, { color: p.texteDoux }]}>Poids</Text>
        <Text style={[typo.micro, styles.cRir, { color: p.texteDoux }]}>RIR</Text>
        <View style={styles.cCoche} />
        <View style={styles.cAction} />
      </View>
      {lignes.map((s, i) => (
        <Fragment key={s.id}>
        <View pointerEvents="box-none" style={[styles.ligne, styles.interne, { minHeight: 34, zIndex: lignes.length - i }]}>
          <View pointerEvents="box-none" style={[styles.cSerie, styles.centre, { alignSelf: 'stretch' }]}>
            {/* L'étoile du record se pose à gauche du numéro (même hauteur), qui reste aligné avec les autres */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* Deux cases de même largeur de chaque côté du numéro : l'étoile prend celle de gauche, et le numéro reste exactement centré */}
              <Text accessible={false} style={{ width: 16, textAlign: 'center', color: p.record, fontSize: 14, lineHeight: 20 }}>{record && record.indexMeilleure === i ? '★' : ''}</Text>
              <Text style={[typo.corpsFort, { color: record && record.indexMeilleure === i ? p.record : p.ok, fontVariant: ['tabular-nums'] }]}>{i + 1}</Text>
              <View style={{ width: 16 }} />
            </View>
            {/* La récup prise après cette série : en tout petit, ENTRE ce numéro et le suivant (elle ne prend aucune hauteur de plus ; touche pour la corriger) */}
            {recupActive && s.rest_s != null ? (
              <View pointerEvents="box-none" style={styles.reposEntre}>
                <ValeurRepos nu colonne={{}} couleurTexte={p.texteDoux} texte={chronoRepos(s.rest_s)} reposS={s.rest_s} numero={i + 1} couleur={couleur} onEnregistrer={enregistrer(s, 'repos')} />
              </View>
            ) : null}
          </View>
          <ValeurEditable colonne={styles.cReps} couleurTexte={p.texte} texte={String(s.reps)} brut={brutDe(s).reps} etiquette={`Répétitions de la série ${i + 1}`} couleur={couleur} onEnregistrer={enregistrer(s, 'reps')} />
          <ValeurEditable colonne={styles.cPoids} couleurTexte={p.texte} texte={`${formatNombre(s.weight_kg)} kg`} brut={brutDe(s).poids} etiquette={`Poids de la série ${i + 1}, en kilos`} couleur={couleur} onEnregistrer={enregistrer(s, 'poids')} />
          <ValeurEditable colonne={styles.cRir} couleurTexte={p.texte} texte={String(s.rir ?? '—')} brut={brutDe(s).rir} etiquette={`Répétitions en réserve de la série ${i + 1}`} couleur={couleur} onEnregistrer={enregistrer(s, 'rir')} />
          <View style={[styles.cCoche, styles.centre]}>
            <Pressable onPress={() => onDecocher(s)} disabled={enCours} accessibilityRole="button" accessibilityLabel={`Série ${i + 1} faite. Toucher pour décocher`} hitSlop={8} style={({ pressed }) => [styles.centre, { width: 28, height: 28, opacity: enCours ? 0.4 : pressed ? 0.6 : 1 }]}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.ok} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>
            </Pressable>
          </View>
          <View style={[styles.cAction, styles.centre]}>
            <Pressable onPress={() => supprimer(s, i + 1)} accessibilityRole="button" accessibilityLabel={`Supprimer la série ${i + 1}`} hitSlop={4} style={({ pressed }) => [styles.poubelle, pressed && { opacity: 0.6 }]}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" stroke={p.danger} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
            </Pressable>
          </View>
        </View>
        {/* Entre les séries : le repos pris (touche pour le corriger) ; sous la dernière série validée, le minuteur qui décompte */}
        {/* Le minuteur s'efface une fois fini s'il n'y a plus de série à faire derrière : plus rien à attendre, rien à afficher */}
        {recupActive && s.id === serieEnRepos && recup != null && s.rest_s == null && (recup < cibleRepos || aVenir.length > 0) ? (
          <View style={styles.repos}>
            <View style={[styles.filet, { backgroundColor: p.trait }]} />
            <ValeurRepos nu colonne={styles.reposVal} couleurTexte={recup >= cibleRepos ? p.ok : couleur} texte={recup >= cibleRepos ? 'RÉCUP TERMINÉE' : `RÉCUP ${chronoRepos(cibleRepos - recup)} · EN COURS`} reposS={cibleRepos} numero={i + 1} couleur={couleur} onEnregistrer={async (t) => { const n = Number(t); if (t !== '' && Number.isFinite(n) && n > 0) onCible(n); return ''; }} />
            <View style={[styles.filet, { backgroundColor: p.trait }]} />
          </View>
        ) : null}
        </Fragment>
      ))}
      {aVenir.map((v, k) => (
        <View key={`avenir-${k}`} style={[styles.ligne, styles.interne, styles.encours, { backgroundColor: p.surface2 }]}>
          <Text style={[typo.corpsFort, styles.cSerie, { color: couleur, fontVariant: ['tabular-nums'] }]}>{v.numero}</Text>
          <ValeurEditable colonne={styles.cReps} couleurTexte={teinte(v.saisis, 'reps')} texte={v.brouillon.reps || '—'} brut={v.brouillon.reps} etiquette={`Répétitions de la série prévue ${v.numero}`} couleur={couleur} onEnregistrer={async (t) => onBrouillon(k, 'reps', t)} />
          <ValeurEditable colonne={styles.cPoids} couleurTexte={teinte(v.saisis, 'poids')} texte={`${v.brouillon.poids || '0'} kg`} brut={v.brouillon.poids} etiquette={`Poids de la série prévue ${v.numero}, en kilos`} couleur={couleur} onEnregistrer={async (t) => onBrouillon(k, 'poids', t)} />
          <ValeurEditable colonne={styles.cRir} couleurTexte={teinte(v.saisis, 'rir')} texte={v.brouillon.rir || '—'} brut={v.brouillon.rir} etiquette={`Répétitions en réserve de la série prévue ${v.numero}`} couleur={couleur} onEnregistrer={async (t) => onBrouillon(k, 'rir', t)} />
          {/* La coche : valide la série (à gauche de la récupération) */}
          <View style={[styles.cCoche, styles.centre]}>
            <Pressable
              onPress={() => onValider(k)}
              disabled={enCours || k > 0}
              accessibilityRole="button"
              accessibilityState={{ disabled: enCours || k > 0 }}
              accessibilityLabel={k > 0 ? `Valider la série ${v.numero} (d'abord la série ${aVenir[0].numero})` : `Valider la série ${v.numero}`}
              style={({ pressed }) => [styles.coche, styles.centre, { borderColor: enCours && k === 0 ? p.ok : couleur, backgroundColor: enCours && k === 0 ? p.ok : 'transparent', opacity: enCours && k === 0 ? 1 : enCours || k > 0 ? 0.3 : pressed ? 0.6 : 1 }]}
            >
              {/* Le toucher se voit tout de suite : le rond se remplit pendant que la série s'enregistre */}
              {enCours && k === 0 ? <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.encreSurCouleur} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg> : null}
            </Pressable>
          </View>
          {/* La croix : retire une ligne à faire */}
          <View style={[styles.cAction, styles.centre]}>
            <Pressable onPress={() => onRetirerSerie(k)} accessibilityRole="button" accessibilityLabel={`Retirer la série prévue ${v.numero}`} hitSlop={4} style={({ pressed }) => [styles.poubelle, pressed && { opacity: 0.6 }]}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 6l12 12M18 6L6 18" stroke={p.texteDoux} strokeWidth={2.4} strokeLinecap="round" /></Svg>
            </Pressable>
          </View>
        </View>
      ))}
      {peutAjouter ? (
        <Pressable onPress={onAjouterSerie} accessibilityRole="button" accessibilityLabel="Ajouter une série" style={({ pressed }) => [styles.ajouterSerie, pressed && { opacity: 0.6 }]}>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M12 5v14M5 12h14" stroke={couleur} strokeWidth={2.6} strokeLinecap="round" /></Svg>
          <Text style={[typo.petit, { color: couleur, fontWeight: '600' }]}>Ajouter une série</Text>
        </Pressable>
      ) : (
        <Text style={[typo.petit, { color: p.texteMuet, padding: espace.e3 }]}>60 séries au maximum pour un exercice.</Text>
      )}
      {aVenir.map((v, k) => (!validerSerie({ ...v.brouillon, repos: '' }).ok ? (
        <Text key={`erreur-${k}`} accessibilityRole="alert" style={[typo.petit, { color: p.danger, paddingHorizontal: espace.e3, paddingBottom: espace.e2 }]}>
          Série {v.numero} : {(validerSerie({ ...v.brouillon, repos: '' }) as { ok: false; erreur: string }).erreur}
        </Text>
      ) : null))}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.carte, borderWidth: 1, overflow: 'hidden', paddingBottom: espace.e2 },
  // Les lignes du tableau : un peu de marge sur les côtés, pas de filets (l'air sépare les séries)
  interne: { marginLeft: espace.e4, marginRight: espace.e1 },
  // La ligne de la série à faire : surlignée, aux coins arrondis
  encours: { minHeight: 38, borderRadius: rayon.carte },
  entete: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 56, padding: espace.e3 },
  accent: { width: 4, height: 22, borderRadius: 2 },
  menu: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  halo: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 12 },
  badgeRecord: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  pastille: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 26 },
  centre: { alignItems: 'center', justifyContent: 'center' },
  poubelle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  cSerie: { width: 44, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cReps: { width: 68, textAlign: 'center' },
  cPoids: { width: 92, textAlign: 'center' },
  cRir: { width: 68, textAlign: 'center' },
  repos: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espace.e1, marginHorizontal: espace.e1, minHeight: 18 },
  reposEntre: { position: 'absolute', left: 0, right: 0, bottom: -9, height: 18, alignItems: 'center', justifyContent: 'center' },
  filet: { flex: 1, height: StyleSheet.hairlineWidth },
  reposVal: { alignItems: 'center', justifyContent: 'center' },
  // La colonne de la coche, à gauche de la récupération
  cCoche: { width: 36, alignItems: 'center' },
  coche: { width: 26, height: 26, borderRadius: 13, borderWidth: 2 },
  ajouterSerie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 32 },
  cAction: { width: 32 },
});
