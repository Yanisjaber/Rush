import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { usePalette } from '@/theme/usePalette';

// La flèche de retour d'une page des Paramètres ouverte seule (depuis l'Accueil), sans la liste des Paramètres en dessous :
// iOS n'en dessine alors aucune. Icône seule (une flèche, pas de texte) : iOS 26 la pose dans sa pastille de verre ronde, comme la flèche native.
export function FlecheRetour() {
  const p = usePalette();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={8}
      style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Path d="M15 5l-7 7 7 7" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}
