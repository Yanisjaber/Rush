import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { clair } from '@/theme/couleurs';
import { usePalette } from '@/theme/usePalette';
import { BoutonNatif as BoutonNatifJs, type PropsBoutonNatif } from './BoutonNatif';

// Le bouton plein de l'enregistreur (Terminer, Série faite) sur iOS : le vrai bouton d'Apple (un Button SwiftUI en verre teinté, le liquid glass d'iOS 26),
// dessiné par le système : forme, taille et retour au toucher natifs.
//
// Le module natif (@expo/ui) n'existe que dans une app recompilée après son ajout, et le verre n'existe qu'à partir d'iOS 26 : sinon (ou si l'import échoue)
// on se rabat sur le bouton JS plutôt que de planter.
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

export function BoutonNatif(props: PropsBoutonNatif) {
  const p = usePalette();
  // Un toucher peut atteindre À LA FOIS le bouton natif et sa marge : sans garde, l'action part deux fois (deux séries ajoutées d'un seul toucher).
  const dernier = useRef(0);
  const declencher = () => {
    const maintenant = Date.now();
    if (maintenant - dernier.current < 600) return;
    dernier.current = maintenant;
    props.onPress();
  };
  // Le grand bouton prend la largeur MESURÉE de son conteneur (en pixels) : un pourcentage ne tient pas partout (dans une feuille, le bouton restait en pilule)
  const [largeur, setLargeur] = useState(0);
  if (!NATIF) return <BoutonNatifJs {...props} />;
  const { Host, Button, Text: TexteNatif } = NATIF.ui;
  const { buttonStyle, controlSize, tint, foregroundStyle, frame, disabled } = NATIF.modifs;
  const grand = props.taille === 'grand';
  const inactif = props.desactive || props.enCours;
  const modifiers = [
    buttonStyle('glassProminent'),
    controlSize(grand ? 'extraLarge' : 'regular'),
    tint(props.teinte),
    foregroundStyle(props.couleurTexte ?? p.encreSurCouleur),
    ...(grand ? [frame({ maxWidth: 10000 })] : []),
    ...(inactif ? [disabled(true)] : []),
  ];
  return (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? props.libelle}
      accessibilityState={{ disabled: inactif, busy: props.enCours }}
      onAccessibilityTap={inactif ? undefined : declencher}
      onLayout={grand ? (e) => setLargeur(Math.round(e.nativeEvent.layout.width)) : undefined}
      style={grand ? { alignSelf: 'stretch', width: '100%' } : { alignSelf: 'center' }}
    >
      {/* Un bouton d'Apple « regular » fait environ 34 pt de haut : la marge autour (qui déclenche aussi l'action) ramène la zone de toucher à 44 pt */}
      <Pressable onPress={inactif ? undefined : declencher} accessible={false} style={{ paddingVertical: grand ? 0 : 5, justifyContent: 'center', ...(grand ? { alignSelf: 'stretch', width: '100%' } : {}) }}>
        {/* Le thème de l'app (clair ou sombre) s'impose au bouton, pas celui du téléphone */}
        <Host matchContents={grand ? false : true} colorScheme={p.fond === clair.fond ? 'light' : 'dark'} style={grand ? { width: largeur || '100%', height: 64 } : undefined}>
          {grand ? (
            // Le texte du bouton prend toute la largeur : c'est lui qui étire le verre (un cadre posé sur le bouton ne l'agrandit pas toujours)
            <Button onPress={declencher} modifiers={modifiers}>
              <TexteNatif modifiers={[frame({ maxWidth: 10000 })]}>{props.enCours ? 'Enregistrement…' : props.libelle}</TexteNatif>
            </Button>
          ) : (
            <Button onPress={declencher} label={props.enCours ? 'Enregistrement…' : props.libelle} modifiers={modifiers} />
          )}
        </Host>
        {props.enCours ? <ActivityIndicator color={props.couleurTexte ?? p.encreSurCouleur} style={{ position: 'absolute', alignSelf: 'center' }} /> : null}
      </Pressable>
    </View>
  );
}
