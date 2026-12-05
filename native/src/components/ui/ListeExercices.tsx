import { useCallback, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

// La liste des exercices de la séance, qu'on réordonne en restant appuyé sur une carte puis en la glissant vers le haut ou le bas.
// Les cartes ont des hauteurs différentes (repliées ou ouverte) : on les mesure. Pendant le glissement, les autres se poussent pour faire de la place
// à celle qu'on tient ; au lâcher, l'ordre change. Un balayage vers la gauche (supprimer) ne se confond pas avec ce geste : il se fait sans rester appuyé.
const MAINTIEN_MS = 350;

interface Props {
  cles: string[];
  /** Appelé au lâcher : la carte de l'index `de` va à l'index `vers`. */
  onDeplacer: (de: number, vers: number) => void;
  /** Un glissement commence ou finit (pour couper le défilement de la page et le balayage). */
  onGlisse: (enCours: boolean) => void;
  rendre: (cle: string) => ReactNode;
}

export function ListeExercices({ cles, onDeplacer, onGlisse, rendre }: Props) {
  const hauteurs = useRef<Record<string, number>>({});
  const ty = useSharedValue(0);
  const [actif, setActif] = useState<{ de: number; vers: number } | null>(null);
  const suivi = useRef<{ de: number; vers: number } | null>(null);

  // Le haut de chaque carte (les cartes se touchent : leur marge basse fait partie de leur hauteur)
  const hauts = () => {
    let y = 0;
    return cles.map((c) => { const h = hauteurs.current[c] ?? 0; const r = y; y += h; return r; });
  };

  const debut = useCallback((index: number) => {
    suivi.current = { de: index, vers: index };
    ty.value = 0;
    setActif({ de: index, vers: index });
    onGlisse(true);
  }, [onGlisse, ty]);

  const bouge = useCallback((dy: number) => {
    const s = suivi.current;
    if (!s) return;
    ty.value = dy;
    const h = hauts();
    const centre = h[s.de] + (hauteurs.current[cles[s.de]] ?? 0) / 2 + dy;
    // Le nombre d'AUTRES cartes dont le centre est au-dessus du centre de la carte tenue = sa nouvelle place
    let vers = 0;
    cles.forEach((c, k) => { if (k !== s.de && h[k] + (hauteurs.current[c] ?? 0) / 2 < centre) vers += 1; });
    if (vers !== s.vers) {
      s.vers = vers;
      setActif({ de: s.de, vers });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cles, ty]);

  const fin = useCallback(() => {
    const s = suivi.current;
    suivi.current = null;
    setActif(null);
    ty.value = 0;
    onGlisse(false);
    if (s && s.vers !== s.de) onDeplacer(s.de, s.vers);
  }, [onDeplacer, onGlisse, ty]);

  // De combien chaque carte est poussée pour faire de la place
  const pousse = (index: number): number => {
    if (!actif || index === actif.de) return 0;
    const hTenue = hauteurs.current[cles[actif.de]] ?? 0;
    if (actif.de < actif.vers && index > actif.de && index <= actif.vers) return -hTenue;
    if (actif.de > actif.vers && index >= actif.vers && index < actif.de) return hTenue;
    return 0;
  };

  return (
    <View>
      {cles.map((cle, index) => (
        <Carte key={cle} index={index} leve={actif?.de === index} pousse={pousse(index)} anime={!!actif} ty={ty} onMesure={(h) => { hauteurs.current[cle] = h; }} onDebut={debut} onBouge={bouge} onFin={fin}>
          {rendre(cle)}
        </Carte>
      ))}
    </View>
  );
}

interface CarteProps {
  index: number;
  leve: boolean;
  pousse: number;
  anime: boolean;
  ty: SharedValue<number>;
  onMesure: (hauteur: number) => void;
  onDebut: (index: number) => void;
  onBouge: (dy: number) => void;
  onFin: () => void;
  children: ReactNode;
}

function Carte({ index, leve, pousse, anime, ty, onMesure, onDebut, onBouge, onFin, children }: CarteProps) {
  const pan = usePanGesture({
    activateAfterLongPress: MAINTIEN_MS,
    // Un balayage horizontal (supprimer) fait échouer ce geste tout de suite : il laisse la main au balayage de la carte
    failOffsetX: [-8, 8],
    runOnJS: true,
    onActivate: () => onDebut(index),
    onUpdate: (e) => onBouge(e.translationY),
    onFinalize: () => onFin(),
  });
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: leve ? ty.value : anime ? withTiming(pousse, { duration: 180 }) : pousse },
      { scale: withTiming(leve ? 1.02 : 1, { duration: 120 }) },
    ],
    zIndex: leve ? 10 : 0,
    opacity: leve ? 0.94 : 1,
  }));
  return (
    <Animated.View onLayout={(e) => onMesure(e.nativeEvent.layout.height)} style={[styles.carte, style]}>
      <GestureDetector gesture={pan}>
        <View collapsable={false}>{children}</View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  carte: {},
});
