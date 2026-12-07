import { ActivityIndicator, View } from 'react-native';
import { usePalette } from '@/theme/usePalette';
import { BoutonNatif as BoutonNatifJs, type PropsBoutonNatif } from './BoutonNatif';

// Le bouton plein de l'app (couleur du sport) sur Android : le vrai bouton Material (Jetpack Compose, via @expo/ui).
// Si le module natif manque (app pas recompilée), le bouton JS prend le relais plutôt que de planter.
type Natif = { ui: typeof import('@expo/ui/jetpack-compose'); modifs: typeof import('@expo/ui/jetpack-compose/modifiers') };
function chargerNatif(): Natif | null {
  try {
    return { ui: require('@expo/ui/jetpack-compose'), modifs: require('@expo/ui/jetpack-compose/modifiers') };
  } catch {
    return null;
  }
}
const NATIF = chargerNatif();

export function BoutonNatif(props: PropsBoutonNatif) {
  const p = usePalette();
  if (!NATIF) return <BoutonNatifJs {...props} />;
  const { Host, Button, Text: TexteNatif } = NATIF.ui;
  const { fillMaxWidth, height } = NATIF.modifs;
  const grand = props.taille === 'grand';
  const inactif = !!(props.desactive || props.enCours);
  const couleurTexte = props.couleurTexte ?? p.encreSurCouleur;
  const libelle = props.enCours ? 'Enregistrement…' : props.libelle;
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? props.libelle}
      accessibilityState={{ disabled: inactif, busy: props.enCours }}
      style={grand ? { alignSelf: 'stretch' } : { alignSelf: 'center' }}
    >
      <Host matchContents={!grand} style={grand ? { alignSelf: 'stretch', height: 60 } : undefined}>
        <Button
          onClick={props.onPress}
          enabled={!inactif}
          colors={{ containerColor: props.teinte, contentColor: couleurTexte, disabledContainerColor: p.trait, disabledContentColor: p.texteMuet }}
          modifiers={grand ? [fillMaxWidth(), height(60)] : [height(44)]}
        >
          <TexteNatif>{libelle}</TexteNatif>
        </Button>
      </Host>
      {props.enCours ? <ActivityIndicator color={couleurTexte} style={{ position: 'absolute', alignSelf: 'center', top: grand ? 20 : 12 }} /> : null}
    </View>
  );
}
