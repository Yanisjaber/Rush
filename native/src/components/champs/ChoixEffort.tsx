import { Pressable, StyleSheet, Text, View } from 'react-native';
import { rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le choix d'un effort ressenti de 1 à 10 (facultatif : retoucher le chiffre choisi l'efface). Dix pastilles sur une seule ligne (étroites, mais hautes de 44 pt), avec une phrase qui explique l'échelle.
export function ChoixEffort({ valeur, onChange, etiquette, aide, max = 10 }: { valeur: number | null; onChange: (v: number | null) => void; etiquette: string; aide?: string; max?: number }) {
  const p = usePalette();
  return (
    <View style={{ gap: 6 }}>
      <Text style={[typo.petit, styles.etiquette, { color: p.texteDoux }]}>{etiquette}</Text>
      <View style={styles.effort} accessibilityRole="radiogroup" accessibilityLabel={`${etiquette} : de 1 à ${max}`}>
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
          const actif = valeur === n;
          return (
            <Pressable
              key={n}
              onPress={() => onChange(actif ? null : n)}
              accessibilityRole="radio"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={`${etiquette} ${n} sur ${max}`}
              hitSlop={{ top: 3, bottom: 3 }}
              style={[styles.note, { backgroundColor: actif ? p.texte : p.surface }]}
            >
              <Text style={[typo.corpsFort, { color: actif ? p.fond : p.texte, fontSize: 14, lineHeight: 18 }]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      {aide ? <Text style={[typo.petit, { color: p.texteDoux, paddingLeft: 16 }]}>{aide}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  etiquette: { paddingLeft: 16, fontFamily: police.texte600 },
  effort: { flexDirection: 'row', gap: 3 },
  // Étroites et basses : dix pastilles sur une ligne (hitSlop pour garder une zone de toucher de 44 pt de haut)
  note: { flex: 1, minHeight: 38, borderRadius: rayon.rond, alignItems: 'center', justifyContent: 'center' },
});
