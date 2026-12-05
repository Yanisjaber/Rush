import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeuilleExercices } from '@/components/feuilles/FeuilleExercices';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import type { Exercice } from '@/data/sports/exercices';
import type { ExerciceSeance } from '@/data/sports/seance-directe';
import type { ProgrammeForce } from '@/data/types';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'écran avant le chrono d'une séance libre (pas de programme prévu aujourd'hui) : trois choix, en grandes cartes.
//  - Commencer : le chrono part, les exercices s'ajoutent en route.
//  - Choisir les exos : on compose la liste, puis « Commencer » lance le chrono avec elle.
//  - Choisir une séance : un programme enregistré, ses exercices sont repris.
// Rien n'est créé en base tant qu'on n'a pas lancé le chrono.
interface Props {
  couleur: string;
  programmes: ProgrammeForce[];
  onFermer: () => void;
  onCommencer: (exercices: ExerciceSeance[]) => void;
  onProgramme: (programme: ProgrammeForce) => void;
}

type Mode = 'menu' | 'exos' | 'seances';

function Carte({ titre, texte, onPress, plein, couleur }: { titre: string; texte: string; onPress: () => void; plein?: boolean; couleur: string }) {
  const p = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${titre}. ${texte}`} style={({ pressed }) => [styles.carte, { backgroundColor: plein ? couleur : fondCarte(p), opacity: pressed ? 0.85 : 1 }]}>
      <Text style={[styles.titreCarte, { color: plein ? p.encreSurCouleur : p.texte }]}>{titre}</Text>
      <Text style={[typo.petit, { color: plein ? p.encreSurCouleur : p.texteDoux }]}>{texte}</Text>
    </Pressable>
  );
}

export function EcranDepart({ couleur, programmes, onFermer, onCommencer, onProgramme }: Props) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>('menu');
  const [choix, setChoix] = useState<ExerciceSeance[]>([]);
  const [picker, setPicker] = useState(false);
  const titre = mode === 'menu' ? 'Nouvelle séance' : mode === 'exos' ? 'Choisir les exercices' : 'Choisir une séance';
  const retour = () => (mode === 'menu' ? onFermer() : setMode('menu'));

  return (
    <View style={[styles.page, { backgroundColor: p.fond, paddingTop: insets.top }]}>
      <View style={styles.haut}>
        <Pressable onPress={retour} accessibilityRole="button" accessibilityLabel={mode === 'menu' ? 'Fermer' : 'Retour'} style={({ pressed }) => [styles.retour, pressed && { opacity: 0.6 }]}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}>
            <Path d={mode === 'menu' ? 'M6 9l6 6 6-6' : 'M15 6l-6 6 6 6'} stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>{titre}</Text>
          <Text style={[typo.petit, { color: p.texteDoux }]}>Muscu · séance libre</Text>
        </View>
      </View>

      {mode === 'menu' ? (
        <View style={styles.cartes}>
          <Carte plein couleur={couleur} titre="Commencer" texte="Le chrono part tout de suite, tu ajoutes les exercices en route." onPress={() => onCommencer([])} />
          <Carte couleur={couleur} titre="Choisir les exos" texte="Tu prépares ta liste d'exercices avant de lancer le chrono." onPress={() => setMode('exos')} />
          <Carte couleur={couleur} titre="Choisir une séance" texte="Tu reprends une de tes séances enregistrées." onPress={() => setMode('seances')} />
        </View>
      ) : null}

      {mode === 'exos' ? (
        <>
          <ScrollView contentContainerStyle={styles.liste}>
            {choix.length === 0 ? <Text style={[typo.corps, { color: p.texteDoux, textAlign: 'center', paddingVertical: espace.e5 }]}>Aucun exercice pour l'instant.</Text> : null}
            {choix.map((e) => (
              <View key={e.cle} style={[styles.ligne, { backgroundColor: fondCarte(p) }]}>
                <View style={[styles.accent, { backgroundColor: couleur }]} />
                <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{e.nom}</Text>
                <Pressable onPress={() => setChoix((c) => c.filter((x) => x.cle !== e.cle))} accessibilityRole="button" accessibilityLabel={`Retirer ${e.nom}`} hitSlop={8} style={styles.retirer}>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 6l12 12M18 6L6 18" stroke={p.texteDoux} strokeWidth={2.2} strokeLinecap="round" /></Svg>
                </Pressable>
              </View>
            ))}
            <Pressable onPress={() => setPicker(true)} accessibilityRole="button" accessibilityLabel="Ajouter un exercice" style={({ pressed }) => [styles.ajout, { borderColor: p.trait }, pressed && { opacity: 0.6 }]}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>+ Ajouter un exercice</Text>
            </Pressable>
          </ScrollView>
          <View style={[styles.bas, { paddingBottom: Math.max(insets.bottom, espace.e3) }]}>
            <BoutonNatif taille="grand" libelle={choix.length ? `Commencer · ${choix.length} exercice${choix.length > 1 ? 's' : ''}` : 'Commencer'} accessibilityLabel="Commencer la séance : le chrono démarre" onPress={() => onCommencer(choix)} teinte={couleur} />
          </View>
          <FeuilleExercices
            ouvert={picker}
            onFermer={() => setPicker(false)}
            onChoisir={(e: Exercice) => { setChoix((c) => [...c, { cle: e.cle, nom: e.nom, groupe: e.groupe }]); setPicker(false); }}
            deja={choix.map((e) => e.cle)}
            couleur={couleur}
          />
        </>
      ) : null}

      {mode === 'seances' ? (
        <ScrollView contentContainerStyle={styles.liste}>
          {programmes.length === 0 ? <Text style={[typo.corps, { color: p.texteDoux, textAlign: 'center', paddingVertical: espace.e5 }]}>Aucune séance enregistrée pour l'instant. Tu peux en créer dans l'onglet Muscu.</Text> : null}
          {programmes.map((g) => (
            <Pressable key={g.id} onPress={() => onProgramme(g)} accessibilityRole="button" accessibilityLabel={`${g.name}, ${g.exercises.length} exercice${g.exercises.length > 1 ? 's' : ''}. Commencer`} style={({ pressed }) => [styles.ligne, styles.ligneGrande, { backgroundColor: fondCarte(p), opacity: pressed ? 0.85 : 1 }]}>
              <View style={[styles.accent, { backgroundColor: couleur }]} />
              <View style={{ flex: 1 }}>
                <Text style={[typo.corpsFort, { color: p.texte }]}>{g.name}</Text>
                <Text style={[typo.petit, { color: p.texteDoux }]}>{g.exercises.length} exercice{g.exercises.length > 1 ? 's' : ''}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  haut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, paddingHorizontal: espace.e2, paddingVertical: espace.e2 },
  retour: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cartes: { flex: 1, justifyContent: 'center', padding: espace.e4, paddingBottom: espace.e6, gap: espace.e3 },
  carte: { minHeight: 132, borderRadius: rayon.bloc, padding: espace.e4, justifyContent: 'flex-end', gap: espace.e1 },
  titreCarte: { fontFamily: police.titre800, fontSize: 22, lineHeight: 26 },
  liste: { padding: espace.e4, paddingBottom: espace.e5, gap: espace.e3 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 56, borderRadius: rayon.carte, padding: espace.e3 },
  ligneGrande: { minHeight: 72, paddingHorizontal: espace.e4 },
  accent: { width: 4, height: 22, borderRadius: 2 },
  retirer: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
  ajout: { minHeight: 52, borderRadius: rayon.carte, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  bas: { paddingHorizontal: espace.e4, paddingTop: espace.e3 },
});
