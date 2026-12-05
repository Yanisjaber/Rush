import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { BrutSerie } from '@/data/sports/edition-serie';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les pastilles du carnet de muscu, partagées par le détail d'une séance (mode Modifier) et par l'enregistreur de séance :
// une valeur posée sur une petite pastille, et la même pastille qu'on touche pour la corriger sur place.

/** Une valeur du tableau posée sur une petite pastille (un fond un peu plus clair que la carte) ; `colonne` garde la largeur de la colonne. */
export function Valeur({ colonne, couleurTexte, children }: { colonne: object; couleurTexte: string; children: string | number }) {
  const p = usePalette();
  return (
    <View style={[colonne, styles.celluleValeur]}>
      <View style={[styles.valeur, { backgroundColor: p.surface2 }]}>
        <Text style={[typo.petit, { color: couleurTexte, fontVariant: ['tabular-nums'] }]}>{children}</Text>
      </View>
    </View>
  );
}

export type ChampSerie = keyof BrutSerie;

// Dans un champ de saisie, l'interligne du style « petit » (20 pt) décale le texte vers le bas : on le retire pour que le chiffre reste centré comme dans la pastille.
const { lineHeight: _interligne, ...champTypo } = typo.petit;

/** Mode Modifier : la même pastille, mais on la touche et elle devient un champ sur place ; en quittant le champ (touche « OK » du clavier ou autre pastille), la valeur est enregistrée. */
export function ValeurEditable({ colonne, couleurTexte, texte, brut, etiquette, couleur, onEnregistrer }: { colonne: object; couleurTexte: string; texte: string; brut: string; etiquette: string; couleur: string; onEnregistrer: (saisie: string) => Promise<string> }) {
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


const styles = StyleSheet.create({
  champValeur: { minWidth: 52, height: 28, borderWidth: 2, borderRadius: 12, textAlign: 'center', paddingHorizontal: 6, paddingVertical: 0, textAlignVertical: 'center', fontVariant: ['tabular-nums'] },
  celluleValeur: { alignItems: 'center', justifyContent: 'center' },
  valeur: { minHeight: 24, borderRadius: 12, paddingHorizontal: 8, justifyContent: 'center' },
});
