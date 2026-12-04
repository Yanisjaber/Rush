import { useMemo, useState } from 'react';
import { Modal, Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { chercherExercices, GROUPES, ORDRE_GROUPES, type Exercice } from '@/data/sports/exercices';
import { espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Choisir l'exercice à ajouter à la séance (version de départ : la liste de la bibliothèque rangée par groupe musculaire, avec une barre de recherche).
// `deja` = les exercices déjà dans la séance (ils portent une coche : les toucher revient dessus).
interface Props {
  ouvert: boolean;
  onFermer: () => void;
  onChoisir: (e: Exercice) => void;
  deja: string[];
  couleur: string;
}

export function FeuilleExercices({ ouvert, onFermer, onChoisir, deja, couleur }: Props) {
  const p = usePalette();
  const haut = useSafeAreaInsets().top;
  const bas = useSafeAreaInsets().bottom;
  const [texte, setTexte] = useState('');
  const sections = useMemo(() => {
    const tous = chercherExercices([], { texte });
    return ORDRE_GROUPES.map((g) => ({ cle: g, titre: GROUPES[g].nom, data: tous.filter((e) => e.groupe === g) })).filter((s) => s.data.length > 0);
  }, [texte]);
  const fermer = () => {
    setTexte('');
    onFermer();
  };
  return (
    <Modal visible={ouvert} animationType="slide" presentationStyle="pageSheet" onRequestClose={fermer}>
      <View style={[styles.page, { backgroundColor: p.fond, paddingTop: Math.max(haut, espace.e4) > 24 ? espace.e3 : espace.e4 }]}>
        <View style={styles.tete}>
          <Text accessibilityRole="header" style={[typo.titre2, { color: p.texte, flex: 1 }]}>Ajouter un exercice</Text>
          <Pressable onPress={fermer} accessibilityRole="button" accessibilityLabel="Fermer" style={({ pressed }) => [styles.fermer, pressed && { opacity: 0.6 }]}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 6l12 12M18 6L6 18" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" /></Svg>
          </Pressable>
        </View>
        <TextInput
          value={texte}
          onChangeText={setTexte}
          placeholder="Rechercher un exercice"
          placeholderTextColor={p.texteMuet}
          accessibilityLabel="Rechercher un exercice"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
          style={[typo.corps, styles.recherche, { color: p.texte, backgroundColor: p.fond, borderColor: p.contourChamp }]}
        />
        <SectionList
          sections={sections}
          keyExtractor={(e) => e.cle}
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          contentContainerStyle={{ paddingBottom: bas + espace.e4 }}
          ListEmptyComponent={<Text style={[typo.corps, { color: p.texteMuet, padding: espace.e4 }]}>Aucun exercice ne correspond.</Text>}
          renderSectionHeader={({ section }) => <Text style={[typo.micro, { color: p.texteDoux, paddingHorizontal: espace.e4, paddingTop: espace.e4, paddingBottom: espace.e1 }]}>{section.titre.toUpperCase()}</Text>}
          renderItem={({ item }) => {
            const dedans = deja.includes(item.cle);
            return (
              <Pressable
                onPress={() => {
                  setTexte('');
                  onChoisir(item);
                }}
                accessibilityRole="button"
                accessibilityLabel={dedans ? `${item.nom}, déjà dans la séance` : item.nom}
                style={({ pressed }) => [styles.ligne, { borderTopColor: p.trait }, pressed && { opacity: 0.6 }]}
              >
                <View style={[styles.accent, { backgroundColor: couleur }]} />
                <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{item.nom}</Text>
                {dedans ? (
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.ok} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>
                ) : null}
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  tete: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: espace.e4, paddingBottom: espace.e2 },
  fermer: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  recherche: { marginHorizontal: espace.e4, minHeight: 48, borderWidth: 1, borderRadius: rayon.base, paddingHorizontal: espace.e3 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 52, paddingHorizontal: espace.e4, borderTopWidth: StyleSheet.hairlineWidth },
  accent: { width: 4, height: 22, borderRadius: 2 },
});
