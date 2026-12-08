import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Une durée en deux cases dans une seule pastille : « [ 1 ] h [ 30 ] min ». On tape au clavier numérique, plus de roue.
// Les valeurs sont des textes de chiffres ; au-delà de 59, les minutes sont ramenées à 59.
// `unites` change les deux unités : ['min', 's'] pour une durée en minutes et secondes (la nage).
export function ChampDuree({ etiquette = 'Durée', heures, minutes, onChange, unites = ['h', 'min'] }: { etiquette?: string; heures: string; minutes: string; onChange: (heures: string, minutes: string) => void; unites?: [string, string] }) {
  const p = usePalette();
  const [actif, setActif] = useState(false);
  const chiffres = (t: string, max: number) => t.replace(/\D/g, '').slice(0, max);
  const case_ = { color: p.texte };
  return (
    <View style={{ gap: 6 }}>
      <Text style={[typo.petit, styles.etiquette, { color: p.texteDoux }]}>{etiquette}</Text>
      <View style={[styles.champ, { backgroundColor: p.surface, borderColor: actif ? p.texte : 'transparent' }]}>
        <TextInput
          value={heures}
          onChangeText={(t) => onChange(chiffres(t, 2), minutes)}
          onFocus={() => setActif(true)}
          onBlur={() => setActif(false)}
          keyboardType="number-pad"
          maxLength={2}
          placeholder="0"
          placeholderTextColor={p.texteMuet}
          accessibilityLabel={`${etiquette}, ${unites[0] === 'h' ? 'heures' : unites[0] === 'min' ? 'minutes' : unites[0]}`}
          style={[styles.saisie, case_]}
        />
        <Text style={[styles.unite, { color: p.texteDoux }]}>{unites[0]}</Text>
        <TextInput
          value={minutes}
          onChangeText={(t) => onChange(heures, Number(chiffres(t, 2)) > 59 ? '59' : chiffres(t, 2))}
          onFocus={() => setActif(true)}
          onBlur={() => setActif(false)}
          keyboardType="number-pad"
          maxLength={2}
          placeholder="00"
          placeholderTextColor={p.texteMuet}
          accessibilityLabel={`${etiquette}, ${unites[1] === 'min' ? 'minutes' : unites[1] === 's' ? 'secondes' : unites[1]}`}
          style={[styles.saisie, case_]}
        />
        <Text style={[styles.unite, { color: p.texteDoux }]}>{unites[1]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  etiquette: { paddingLeft: 16, fontFamily: police.texte600 },
  champ: { height: 48, borderRadius: rayon.rond, borderWidth: 2, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  saisie: { minWidth: 30, height: 44, textAlign: 'center', fontFamily: police.texte600, fontSize: 16, paddingVertical: 0, paddingHorizontal: 2 },
  unite: { fontFamily: police.texte600, fontSize: 15, marginRight: 6 },
});
