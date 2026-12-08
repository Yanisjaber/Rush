import { StyleSheet, Text, View } from 'react-native';
import { BarresHebdo } from '@/components/graphes/BarresHebdo';
import { largeurGouttiere } from '@/components/graphes/EchelleBarres';
import { echelleRonde } from '@/data/outils/echelle';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les barres du Bilan avec une étiquette sous certaines barres (les années, ou « 2024 » sous chaque janvier) : le « Tout » du Rythme.
// Mêmes réglages que BarresHebdo (échelle, repère, sélection au doigt) ; `etiquettes[i]` est le texte sous la barre i (null : rien).
interface Props {
  valeurs: number[];
  etiquettes: (string | null)[];
  couleur: string;
  repere?: number;
  unite?: string;
  hauteur?: number;
  ecart?: number;
  rayonBarre?: number;
  selection: number | null;
  onSelection: (index: number | null) => void;
  etiquette: string;
}

export function BarresEtiquetees({ valeurs, etiquettes, couleur, repere, unite = '', hauteur = 150, ecart = 2, rayonBarre = 2, selection, onSelection, etiquette }: Props) {
  const p = usePalette();
  const gouttiere = valeurs.some((v) => v > 0) ? largeurGouttiere(echelleRonde(Math.max(0, ...valeurs)).haut, unite) : 0;
  return (
    <View>
      <BarresHebdo valeurs={valeurs} couleur={couleur} repere={repere} echelle unite={unite} ecart={ecart} rayonBarre={rayonBarre} hauteur={hauteur} selection={selection} onSelection={onSelection} etiquette={etiquette} />
      {/* Même décalage que les barres : marge de -9 pt, puis la largeur de l'échelle */}
      <View style={[styles.ligne, { marginLeft: gouttiere - 9, gap: ecart }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {etiquettes.map((t, i) => (
          <View key={i} style={styles.case}>
            {t ? (
              <Text numberOfLines={1} style={[typo.micro, styles.texte, { color: selection === i ? p.texte : p.texteDoux }]}>
                {t}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', marginTop: 4, height: 16 },
  case: { flex: 1, alignItems: 'center' },
  // Plus large que la case : l'étiquette déborde de chaque côté (visible par défaut), centrée sous sa barre
  texte: { position: 'absolute', width: 44, textAlign: 'center' },
});
