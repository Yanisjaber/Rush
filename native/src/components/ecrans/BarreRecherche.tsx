import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { clair, espace, rayon } from '@/theme/couleurs';
import { usePalette } from '@/theme/usePalette';

// La barre « recherche + bouton de filtre » de l'écran Connexions.
// Sur iOS 26 et plus : le champ et le bouton sont les vrais composants d'Apple (SwiftUI, en verre), comme dans le chat du coach.
// Sinon (Android, iPhone plus ancien, module natif absent) : le champ et le bouton en JS.
interface Props {
  recherche: string;
  onRecherche: (texte: string) => void;
  /** Nombre de filtres actifs : le bouton s'allume dès qu'il y en a un */
  nbFiltres: number;
  onFiltres: () => void;
}

type Natif = { ui: typeof import('@expo/ui/swift-ui'); modifs: typeof import('@expo/ui/swift-ui/modifiers') };
function chargerNatif(): Natif | null {
  try {
    const { isLiquidGlassAvailable } = require('expo-glass-effect') as typeof import('expo-glass-effect');
    if (!isLiquidGlassAvailable()) return null;
    return { ui: require('@expo/ui/swift-ui'), modifs: require('@expo/ui/swift-ui/modifiers') };
  } catch {
    return null;
  }
}
const NATIF = chargerNatif();

export function BarreRecherche({ recherche, onRecherche, nbFiltres, onFiltres }: Props) {
  const p = usePalette();
  const libelle = nbFiltres > 0 ? `Filtres : ${nbFiltres} actif${nbFiltres > 1 ? 's' : ''}` : 'Filtres';

  if (NATIF) {
    const { Host, TextField, Button } = NATIF.ui;
    const { padding, glassEffect, foregroundStyle, buttonStyle, buttonBorderShape, controlSize, labelStyle, tint, font } = NATIF.modifs;
    // Le thème de l'app (clair ou sombre) s'impose aux composants, pas celui du téléphone
    const schema = p.fond === clair.fond ? 'light' : 'dark';
    const actif = nbFiltres > 0;
    return (
      <View style={styles.ligne}>
        <Host matchContents={{ vertical: true }} colorScheme={schema} style={{ flex: 1 }}>
          <TextField
            placeholder="Chercher une marque"
            onTextChange={onRecherche}
            modifiers={[font({ size: 17 }), foregroundStyle(p.texte), padding({ horizontal: 18, vertical: 13 }), glassEffect({ glass: { variant: 'regular' }, shape: 'capsule' })]}
          />
        </Host>
        <View accessible accessibilityRole="button" accessibilityLabel={libelle} onAccessibilityTap={onFiltres}>
          <Host matchContents colorScheme={schema}>
            <Button
              label={libelle}
              systemImage="line.3.horizontal.decrease"
              onPress={onFiltres}
              modifiers={[labelStyle('iconOnly'), buttonStyle(actif ? 'glassProminent' : 'glass'), buttonBorderShape('circle'), controlSize('large'), ...(actif ? [tint(p.texte), foregroundStyle(p.fond)] : [foregroundStyle(p.texte)])]}
            />
          </Host>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.ligne}>
      <View style={{ flex: 1 }}>
        <ChampTexte
          value={recherche}
          onChangeText={onRecherche}
          placeholder="Chercher une marque"
          accessibilityLabel="Chercher une source"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      <Pressable
        onPress={onFiltres}
        accessibilityRole="button"
        accessibilityLabel={libelle}
        style={[styles.boutonFiltre, { backgroundColor: p.surface, borderColor: nbFiltres > 0 ? p.texte : 'transparent' }]}
      >
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path d="M4 7h16M7 12h10M10 17h4" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
        {nbFiltres > 0 ? <View style={[styles.point, { backgroundColor: p.texte }]} /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  boutonFiltre: { width: 48, height: 48, borderRadius: rayon.rond, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  point: { position: 'absolute', top: 6, right: 6, width: 10, height: 10, borderRadius: 5 },
});
