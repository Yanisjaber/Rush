import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clair, espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le sélecteur d'exercice de la musculation : une pastille qui montre l'exercice choisi, et une feuille qui monte du bas avec une barre de recherche
// et la liste des exercices (le plus pratiqué d'abord, avec son muscle et son nombre de séries). Plus riche que le menu déroulant : il y a vite beaucoup d'exercices.
interface Props {
  options: { cle: string; nom: string; detail?: string }[];
  valeur: string;
  onChoisir: (cle: string) => void;
  /** Lu par VoiceOver. */
  etiquette: string;
  couleur: string;
}

// Sur iOS, la pastille est le bouton natif d'Apple (le même que celui du menu d'année : verre sur iOS 26, contour avant), qui ouvre la feuille.
// Le module natif manque dans Expo Go et sur Android : on se rabat sur une pastille JS.
type Natif = { ui: typeof import('@expo/ui/swift-ui'); modifs: typeof import('@expo/ui/swift-ui/modifiers'); verre: boolean };
function chargerNatif(): Natif | null {
  if (Platform.OS !== 'ios') return null;
  try {
    let verre = false;
    try {
      verre = (require('expo-glass-effect') as typeof import('expo-glass-effect')).isLiquidGlassAvailable();
    } catch {
      verre = false;
    }
    return { ui: require('@expo/ui/swift-ui'), modifs: require('@expo/ui/swift-ui/modifiers'), verre };
  } catch {
    return null;
  }
}
const NATIF = chargerNatif();

/** Sans accents ni majuscules : « developpe » trouve « Développé couché ». */
const simple = (t: string): string => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function SelecteurExercice({ options, valeur, onChoisir, etiquette, couleur }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const [ouvert, setOuvert] = useState(false);
  const [recherche, setRecherche] = useState('');
  const { Host, Button, HStack, Image, Text: NativeTexte } = (NATIF?.ui ?? {}) as NonNullable<Natif>['ui'];
  const choisi = options.find((o) => o.cle === valeur) ?? options[0];
  const filtrees = useMemo(() => {
    const q = simple(recherche.trim());
    return q ? options.filter((o) => simple(`${o.nom} ${o.detail ?? ''}`).includes(q)) : options;
  }, [options, recherche]);
  const fermer = () => {
    setOuvert(false);
    setRecherche('');
  };

  return (
    <View>
      {NATIF ? (
        <View accessibilityLabel={`${etiquette} : ${choisi?.nom}`} style={{ minHeight: 44, justifyContent: 'center' }}>
          {/* `key` : la pastille est recréée quand l'exercice change, comme celle du menu d'année (sinon son animation se décale) */}
          <Host key={choisi?.cle} matchContents colorScheme={p.fond === clair.fond ? 'light' : 'dark'}>
            <Button
              onPress={() => setOuvert(true)}
              modifiers={[NATIF.modifs.buttonStyle(NATIF.verre ? 'glass' : 'bordered'), NATIF.modifs.buttonBorderShape('capsule'), NATIF.modifs.contentTransition('identity'), NATIF.modifs.foregroundStyle(p.texte)]}
            >
              <HStack spacing={6}>
                <NativeTexte>{choisi?.nom ?? ''}</NativeTexte>
                <Image systemName="chevron.down" size={11} />
              </HStack>
            </Button>
          </Host>
        </View>
      ) : (
        <Pressable
          onPress={() => setOuvert(true)}
          accessibilityRole="button"
          accessibilityLabel={`${etiquette} : ${choisi?.nom}. Changer`}
          accessibilityState={{ expanded: ouvert }}
          style={[styles.pastille, { borderColor: p.contourChamp }]}
        >
          <Text numberOfLines={1} style={[typo.petit, { color: p.texte, fontFamily: police.texte600, flexShrink: 1 }]}>
            {choisi?.nom}
          </Text>
          <Text style={{ color: p.texteDoux, fontSize: 16, marginTop: -2 }}>⌄</Text>
        </Pressable>
      )}
      <Modal visible={ouvert} transparent animationType="slide" onRequestClose={fermer}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} onPress={fermer} accessibilityRole="button" accessibilityLabel="Fermer la liste" />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.bas} pointerEvents="box-none">
          <View accessibilityViewIsModal style={[styles.feuille, { backgroundColor: p.surface, borderColor: p.trait, paddingBottom: bas + espace.e3 }]}>
            <View style={[styles.poignee, { backgroundColor: p.traitFort }]} />
            <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>
              Choisir un exercice
            </Text>
            <TextInput
              value={recherche}
              onChangeText={setRecherche}
              placeholder="Chercher un exercice"
              placeholderTextColor={p.texteMuet}
              autoCorrect={false}
              autoCapitalize="none"
              clearButtonMode="while-editing"
              returnKeyType="search"
              accessibilityLabel="Chercher un exercice"
              style={[styles.champ, { backgroundColor: p.surface2, borderColor: p.contourChamp, color: p.texte, fontFamily: police.texte400 }]}
            />
            <ScrollView keyboardShouldPersistTaps="handled" style={styles.liste} indicatorStyle={p.fond === '#0c0d10' ? 'white' : 'black'}>
              {filtrees.length ? (
                filtrees.map((o) => {
                  const actif = o.cle === valeur;
                  return (
                    <Pressable
                      key={o.cle}
                      onPress={() => {
                        onChoisir(o.cle);
                        fermer();
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: actif }}
                      accessibilityLabel={`${o.nom}${o.detail ? `, ${o.detail}` : ''}`}
                      style={[styles.ligne, actif && { backgroundColor: p.surface2 }]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={[typo.corps, { color: p.texte, fontFamily: police.texte600 }]}>
                          {o.nom}
                        </Text>
                        {o.detail ? <Text style={[typo.petit, { color: p.texteDoux }]}>{o.detail}</Text> : null}
                      </View>
                      {actif ? <Text style={{ color: couleur, fontSize: 18, fontFamily: police.titre800 }}>✓</Text> : null}
                    </Pressable>
                  );
                })
              ) : (
                <Text style={[typo.corps, { color: p.texteDoux, textAlign: 'center', paddingVertical: espace.e5 }]}>Aucun exercice ne correspond.</Text>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  pastille: { minHeight: 44, maxWidth: 220, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  bas: { flex: 1, justifyContent: 'flex-end' },
  feuille: { maxHeight: '80%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, paddingHorizontal: espace.e4, paddingTop: 10, gap: espace.e3 },
  poignee: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2 },
  champ: { minHeight: 44, borderRadius: rayon.base, borderWidth: 1, paddingHorizontal: 12, fontSize: 16 },
  liste: { flexGrow: 0 },
  ligne: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
});
