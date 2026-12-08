import Svg, { Path } from 'react-native-svg';
import { usePalette } from '@/theme/usePalette';

// La petite flèche vers le bas des menus déroulants, dessinée (et non le caractère « ⌄ », qui se pose toujours un peu trop bas) : elle est centrée dans sa case.
export function ChevronBas({ taille = 18 }: { taille?: number }) {
  const p = usePalette();
  return (
    <Svg width={taille} height={taille} viewBox="0 0 18 18" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M4 7l5 5 5-5" fill="none" stroke={p.texteDoux} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
