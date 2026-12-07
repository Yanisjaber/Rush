import { useRef } from 'react';
import { Pressable, View } from 'react-native';
import { clair } from '@/theme/couleurs';
import { usePalette } from '@/theme/usePalette';
import { BoutonRond as BoutonRondJs, type PropsBoutonRond } from './BoutonRond';

// Le retour rond sur iOS : le vrai bouton d'Apple (un Button SwiftUI en verre, forme ronde, flèche « chevron.left »), dessiné par le système :
// déformation et retour au toucher natifs. Sans verre liquide (iPhone plus ancien) ou si le module natif manque : le rond JS.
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

export function BoutonRond(props: PropsBoutonRond) {
  const p = usePalette();
  // Un toucher peut atteindre À LA FOIS le bouton natif et sa marge : sans garde, l'action partirait deux fois
  const dernier = useRef(0);
  const declencher = () => {
    const maintenant = Date.now();
    if (maintenant - dernier.current < 600) return;
    dernier.current = maintenant;
    props.onPress();
  };
  if (!NATIF) return <BoutonRondJs {...props} />;
  const { Host, Button } = NATIF.ui;
  const { buttonStyle, buttonBorderShape, controlSize, labelStyle, foregroundStyle } = NATIF.modifs;
  return (
    <View accessible accessibilityRole="button" accessibilityLabel={props.libelle} onAccessibilityTap={declencher} style={{ alignSelf: 'flex-start' }}>
      <Pressable onPress={declencher} accessible={false} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        {/* Le thème de l'app (clair ou sombre) s'impose au bouton, pas celui du téléphone */}
        <Host matchContents colorScheme={p.fond === clair.fond ? 'light' : 'dark'}>
          <Button onPress={declencher} label={props.libelle} systemImage="chevron.left" modifiers={[buttonStyle('glass'), buttonBorderShape('circle'), controlSize('large'), labelStyle('iconOnly'), foregroundStyle(p.texte)]} />
        </Host>
      </Pressable>
    </View>
  );
}
