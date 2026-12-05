import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { chercherExercices, GROUPES, ORDRE_GROUPES, type Exercice } from '@/data/sports/exercices';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La liste où l'on coche plusieurs exercices (écran de départ d'une séance libre, ajout d'exercices en cours de séance) :
// une barre de recherche, les exercices COCHÉS en haut (dans l'ordre où on les a cochés), puis la bibliothèque par groupe musculaire.
// `deja` = ceux qui sont déjà dans la séance : ils portent une coche verte et ne se touchent pas.
interface Props {
  /** Les clés cochées, dans l'ordre. */
  choisis: string[];
  onBascule: (e: Exercice) => void;
  deja?: string[];
  couleur: string;
  bas?: number;
}

export function ListeChoixExercices({ choisis, onBascule, deja = [], couleur, bas = espace.e4 }: Props) {
  const p = usePalette();
  const [texte, setTexte] = useState('');
  const sections = useMemo(() => {
    const tous = chercherExercices([], { texte: '' });
    const parCle = new Map(tous.map((e) => [e.cle, e]));
    const hauts = choisis.map((c) => parCle.get(c)).filter((e): e is Exercice => !!e);
    const trouves = texte.trim() ? chercherExercices([], { texte }) : tous;
    const groupes = ORDRE_GROUPES.map((g) => ({ cle: g, titre: GROUPES[g].nom.toUpperCase(), data: trouves.filter((e) => e.groupe === g && !choisis.includes(e.cle)) })).filter((s) => s.data.length > 0);
    return hauts.length ? [{ cle: 'selection', titre: `SÉLECTION · ${hauts.length}`, data: hauts }, ...groupes] : groupes;
  }, [texte, choisis]);

  return (
    <>
      <View style={styles.recherche}>
        <ChampTexte value={texte} onChangeText={setTexte} placeholder="Rechercher un exercice" accessibilityLabel="Rechercher un exercice" autoCorrect={false} clearButtonMode="while-editing" returnKeyType="search" />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(e, i) => `${e.cle}-${i}`}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: bas }}
        ListEmptyComponent={<Text style={[typo.corps, { color: p.texteMuet, padding: espace.e4 }]}>Aucun exercice ne correspond.</Text>}
        renderSectionHeader={({ section }) => <Text style={[typo.micro, { color: section.cle === 'selection' ? couleur : p.texteDoux, paddingHorizontal: espace.e4, paddingTop: espace.e4, paddingBottom: espace.e1 }]}>{section.titre}</Text>}
        renderItem={({ item }) => {
          const dedans = deja.includes(item.cle);
          const pris = choisis.includes(item.cle);
          return (
            <Pressable
              onPress={() => onBascule(item)}
              disabled={dedans}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: pris || dedans, disabled: dedans }}
              accessibilityLabel={dedans ? `${item.nom}, déjà dans la séance` : item.nom}
              style={({ pressed }) => [styles.ligne, { borderTopColor: p.trait, opacity: dedans ? 0.5 : pressed ? 0.6 : 1 }]}
            >
              <View style={[styles.accent, { backgroundColor: couleur }]} />
              <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{item.nom}</Text>
              <View style={[styles.case, pris ? { backgroundColor: couleur, borderColor: couleur } : dedans ? { borderColor: p.ok } : { borderColor: p.traitFort }]}>
                {pris ? <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.encreSurCouleur} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg> : null}
                {dedans ? <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.ok} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg> : null}
              </View>
            </Pressable>
          );
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  recherche: { marginHorizontal: espace.e4 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 52, paddingHorizontal: espace.e4, borderTopWidth: StyleSheet.hairlineWidth },
  accent: { width: 4, height: 22, borderRadius: 2 },
  case: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
