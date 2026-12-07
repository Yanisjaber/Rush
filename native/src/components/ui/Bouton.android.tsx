import { View } from 'react-native';
import { usePalette } from '@/theme/usePalette';
import { Bouton as BoutonJs, texteDuBouton, type PropsBouton } from './BoutonJs';

// Le bouton de l'app sur Android : le vrai bouton Material (Jetpack Compose, via @expo/ui). Principal = plein et clair ; discret = ton sur ton.
// Pleine largeur par défaut ; `petit` : la taille de son texte. Si le module natif manque (app pas recompilée), le bouton JS prend le relais.
type Natif = { ui: typeof import('@expo/ui/jetpack-compose'); modifs: typeof import('@expo/ui/jetpack-compose/modifiers') };
function chargerNatif(): Natif | null {
  try {
    return { ui: require('@expo/ui/jetpack-compose'), modifs: require('@expo/ui/jetpack-compose/modifiers') };
  } catch {
    return null;
  }
}
const NATIF = chargerNatif();

export function Bouton(props: PropsBouton) {
  const p = usePalette();
  const libelle = texteDuBouton(props.children);
  if (!NATIF || libelle === null) return <BoutonJs {...props} />;

  const { Host, Button, Text: TexteNatif } = NATIF.ui;
  const { fillMaxWidth, height } = NATIF.modifs;
  const principal = (props.variante ?? 'principal') === 'principal';
  const petit = !!props.petit;
  const inactif = !!props.disabled;
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? libelle}
      accessibilityState={{ disabled: inactif }}
      style={petit ? { alignSelf: 'center' } : { alignSelf: 'stretch' }}
    >
      <Host matchContents={petit} style={petit ? undefined : { alignSelf: 'stretch', height: 52 }}>
        <Button
          onClick={props.onPress}
          enabled={!inactif}
          colors={{
            containerColor: principal ? p.texte : p.surface2,
            contentColor: principal ? p.fond : props.variante === 'danger' ? p.danger : p.texte,
            disabledContainerColor: p.trait,
            disabledContentColor: p.texteMuet,
          }}
          modifiers={petit ? [height(40)] : [fillMaxWidth(), height(52)]}
        >
          <TexteNatif>{libelle}</TexteNatif>
        </Button>
      </Host>
    </View>
  );
}
