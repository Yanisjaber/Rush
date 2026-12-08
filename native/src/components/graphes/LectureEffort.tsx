import { StyleSheet, Text, View } from 'react-native';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La lecture fixe au-dessus d'une courbe d'efforts : la durée (ou la distance) touchée en petit, la valeur en grand dans la couleur du sport, et à droite une précision (« 3,1 W/kg »).
// Même présentation que les records d'une sortie.
interface Props {
  nom: string;
  valeur: string;
  couleur: string;
  droite?: string | null;
}

export function LectureEffort({ nom, valeur, couleur, droite }: Props) {
  const p = usePalette();
  return (
    <View style={styles.ligne}>
      <View style={{ flex: 1 }}>
        <Text style={[typo.micro, { color: p.texteMuet }]}>{nom}</Text>
        <Text style={{ fontFamily: police.titre800, fontSize: 30, lineHeight: 34, letterSpacing: -0.4, color: couleur }}>{valeur}</Text>
      </View>
      {droite ? <Text style={[typo.corpsFort, { color: p.texte }]}>{droite}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 6 },
});
