import { useRef } from 'react';
import { Pressable, View } from 'react-native';
import { clair } from '@/theme/couleurs';
import { usePalette } from '@/theme/usePalette';
import { Bouton as BoutonJs, texteDuBouton, type PropsBouton } from './BoutonJs';

// Le bouton de l'app sur iOS : le vrai bouton d'Apple (un Button SwiftUI en verre liquide d'iOS 26), dessiné par le système :
// forme, déformation au toucher et retour haptique natifs. Principal = verre plein et clair ; discret = verre sombre.
// Pleine largeur par défaut (la mise en page étire la vue, aucune mesure) ; `petit` : la taille de son texte, centré.
// Sans verre liquide (iPhone plus ancien) ou si le module natif manque : le bouton JS.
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
const HAUTEUR = 50;

export function Bouton(props: PropsBouton) {
  const p = usePalette();
  // Un toucher peut atteindre À LA FOIS le bouton natif et sa marge : sans garde, l'action part deux fois
  const dernier = useRef(0);
  const libelle = texteDuBouton(props.children);
  if (!NATIF || libelle === null) return <BoutonJs {...props} />;

  const { Host, Button, Text: TexteNatif } = NATIF.ui;
  const { buttonStyle, controlSize, tint, foregroundStyle, frame, disabled } = NATIF.modifs;
  const principal = (props.variante ?? 'principal') === 'principal';
  const inactif = !!props.disabled;
  const petit = !!props.petit;
  const declencher = () => {
    const maintenant = Date.now();
    if (maintenant - dernier.current < 600) return;
    dernier.current = maintenant;
    props.onPress();
  };
  const modifiers = [
    buttonStyle(principal ? 'glassProminent' : 'glass'),
    controlSize(petit ? 'regular' : 'extraLarge'),
    tint(principal ? p.texte : p.surface2),
    foregroundStyle(principal ? p.fond : props.variante === 'danger' ? p.danger : p.texte),
    ...(petit ? [] : [frame({ maxWidth: 10000 })]),
    ...(inactif ? [disabled(true)] : []),
  ];
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? libelle}
      accessibilityState={{ disabled: inactif }}
      onAccessibilityTap={inactif ? undefined : declencher}
      style={petit ? { alignSelf: 'center' } : { alignSelf: 'stretch' }}
    >
      {/* Un bouton d'Apple « regular » fait environ 34 pt de haut : la marge autour (qui déclenche aussi l'action) ramène la zone de toucher à 44 pt */}
      <Pressable onPress={inactif ? undefined : declencher} accessible={false} style={{ paddingVertical: petit ? 5 : 0 }}>
        {/* Le thème de l'app (clair ou sombre) s'impose au bouton, pas celui du téléphone */}
        <Host matchContents={petit} colorScheme={p.fond === clair.fond ? 'light' : 'dark'} style={petit ? undefined : { alignSelf: 'stretch', height: HAUTEUR }}>
          {petit ? (
            <Button onPress={declencher} label={libelle} modifiers={modifiers} />
          ) : (
            <Button onPress={declencher} modifiers={modifiers}>
              <TexteNatif modifiers={[frame({ maxWidth: 10000 })]}>{libelle}</TexteNatif>
            </Button>
          )}
        </Host>
      </Pressable>
    </View>
  );
}
