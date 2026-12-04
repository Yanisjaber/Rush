import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le champ du Profil : libellé en petites capitales au-dessus, cadre fin transparent (même style que les champs de FormulaireSection).
export function ChampFin({ etiquette, erreur, style, ...props }: TextInputProps & { etiquette: string; erreur?: boolean }) {
  const p = usePalette();
  return (
    <View>
      <Text style={[typo.micro, { color: p.texteDoux, marginBottom: 6 }]}>{etiquette}</Text>
      <TextInput
        {...props}
        placeholderTextColor={p.texteMuet}
        accessibilityLabel={props.accessibilityLabel ?? etiquette}
        style={[styles.champ, typo.corps, { color: p.texte, backgroundColor: 'transparent', borderColor: erreur ? p.danger : p.contourChamp }, style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  champ: { minHeight: 48, borderWidth: 1, borderRadius: rayon.base, paddingHorizontal: espace.e3 },
});
