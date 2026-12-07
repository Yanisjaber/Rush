import type { ReactNode } from 'react';
import { useRef } from 'react';
import { Keyboard, TextInput, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';

// Une zone où toucher à côté d'un champ texte ferme le clavier et retire le curseur.
// Posée autour de toute l'app (_layout.tsx) et dans chaque fenêtre qui contient un champ (une fenêtre s'ouvre à part : elle n'est pas couverte par celle de l'app).
//
// Important : ce n'est PAS un Pressable. Un parent qui réagit au toucher peut garder le geste sur iPhone
// et empêcher tous les ScrollView en dessous de défiler. Ici on ne fait qu'écouter les doigts qui passent
// (onTouchStart / onTouchEnd), sans jamais devenir « responder » : le défilement et les boutons gardent leur toucher.
export function ZoneClavier({ children, style, modale }: { children: ReactNode; style?: StyleProp<ViewStyle>; modale?: boolean }) {
  const depart = useRef<{ x: number; y: number } | null>(null);
  // Le champ qui avait le clavier AU DÉBUT du toucher, et sa place à ce moment-là. On ne mesure jamais après : à l'ouverture du clavier la page remonte
  // (écran centré, KeyboardAvoidingView), le champ a déjà bougé, le toucher semblait « à côté » et le clavier se refermait aussitôt.
  const avant = useRef<{ champ: unknown; x: number; y: number; l: number; h: number } | null>(null);

  const debut = (e: GestureResponderEvent) => {
    // Un seul doigt : sinon c'est un zoom ou un geste à deux doigts, pas un tap
    depart.current = e.nativeEvent.touches.length === 1 ? { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY } : null;
    avant.current = null;
    const champ = Keyboard.isVisible() ? TextInput.State.currentlyFocusedInput?.() : null;
    // Pas de clavier ouvert à cet instant : ce toucher ne peut pas en fermer un (il sert peut-être justement à l'ouvrir)
    if (!champ) return;
    champ.measure((_x, _y, l, h, px, py) => {
      avant.current = { champ, x: px, y: py, l, h };
    });
  };

  const fin = (e: GestureResponderEvent) => {
    const d = depart.current;
    const c = avant.current;
    depart.current = null;
    avant.current = null;
    if (!d || !c) return;
    const { pageX, pageY } = e.nativeEvent;
    // Un doigt qui a bougé = un défilement ou un balayage, pas un tap : on ne ferme rien
    if (Math.abs(pageX - d.x) > 8 || Math.abs(pageY - d.y) > 8) return;
    // Un tap dans le champ lui-même garde le clavier (déplacer le curseur, sélectionner)
    const dedans = pageX >= c.x && pageX <= c.x + c.l && pageY >= c.y && pageY <= c.y + c.h;
    // Si le doigt a mis un AUTRE champ au premier plan (de l'e-mail au mot de passe), on ne ferme rien
    if (!dedans && TextInput.State.currentlyFocusedInput?.() === c.champ) Keyboard.dismiss();
  };

  return (
    <View accessible={false} accessibilityViewIsModal={modale} onTouchStart={debut} onTouchEnd={fin} style={style}>
      {children}
    </View>
  );
}
