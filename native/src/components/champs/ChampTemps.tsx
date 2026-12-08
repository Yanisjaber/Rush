import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

export interface ValeurTemps {
  heures: string;
  minutes: string;
  secondes: string;
}

// Un temps en trois cases dans une seule pastille : « [ 1 ] h [ 12 ] min [ 30 ] s ». Clavier numérique ; au-delà de 59, minutes et secondes sont ramenées à 59.
// `compact` : sans étiquette au-dessus et plus bas, pour une ligne (les transitions). `sansHeures` : seulement minutes et secondes.
export function ChampTemps({ etiquette, valeur, onChange, compact = false, sansHeures = false }: { etiquette: string; valeur: ValeurTemps; onChange: (suite: ValeurTemps) => void; compact?: boolean; sansHeures?: boolean }) {
  const p = usePalette();
  const [actif, setActif] = useState(false);
  const chiffres = (t: string, max59 = false) => {
    const c = t.replace(/\D/g, '').slice(0, 2);
    return max59 && Number(c) > 59 ? '59' : c;
  };
  const case_ = (cle: keyof ValeurTemps, unite: string, max59: boolean, vide: string) => (
    <>
      <TextInput
        value={valeur[cle]}
        onChangeText={(t) => onChange({ ...valeur, [cle]: chiffres(t, max59) })}
        onFocus={() => setActif(true)}
        onBlur={() => setActif(false)}
        keyboardType="number-pad"
        maxLength={2}
        placeholder={vide}
        placeholderTextColor={p.texteMuet}
        accessibilityLabel={`${etiquette}, ${unite === 'h' ? 'heures' : unite === 'min' ? 'minutes' : 'secondes'}`}
        style={[styles.saisie, { color: p.texte }]}
      />
      <Text style={[styles.unite, { color: p.texteDoux }]}>{unite}</Text>
    </>
  );
  return (
    <View style={{ gap: 6 }}>
      {compact ? null : <Text style={[typo.petit, styles.etiquette, { color: p.texteDoux }]}>{etiquette}</Text>}
      <View style={[styles.champ, { height: compact ? 40 : 48, backgroundColor: p.surface2, borderColor: actif ? p.texte : 'transparent' }]}>
        {sansHeures ? null : case_('heures', 'h', false, '0')}
        {case_('minutes', 'min', true, '00')}
        {case_('secondes', 's', true, '00')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  etiquette: { paddingLeft: 16, fontFamily: police.texte600 },
  champ: { borderRadius: rayon.rond, borderWidth: 2, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 },
  saisie: { minWidth: 28, height: 40, textAlign: 'center', fontFamily: police.texte600, fontSize: 16, paddingVertical: 0, paddingHorizontal: 1 },
  unite: { fontFamily: police.texte600, fontSize: 14, marginRight: 4 },
});
