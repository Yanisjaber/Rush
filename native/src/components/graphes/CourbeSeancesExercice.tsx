import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as TexteSvg } from 'react-native-svg';
import { formatNombre } from '@/data/outils/format';
import type { SeanceExercice } from '@/data/sports/historique-exercice';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La courbe d'un exercice, séance après séance, pour la mesure choisie (charge max, 1RM estimé ou volume de séance).
// On voit les 8 dernières séances d'un coup (la plus récente à droite) ; on fait glisser vers la droite pour remonter plus loin dans le temps.
// L'échelle est calculée sur tout l'historique : elle ne bouge pas quand on glisse, donc on compare ce qu'on voit.
// Un point doré = une séance où tu as battu ton record pour cette mesure ; un point gris = une séance normale. La courbe garde la couleur du sport.
export type MesureExercice = 'poids' | 'rm' | 'volume';

const VISIBLES = 8;
const HAUTEUR = 240;
const HAUT_PLAN = 34; // la place des chiffres au-dessus du point le plus haut
const BAS_PLAN = 34; // la place des dates sous la courbe

const jourMois = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
/** La valeur d'une séance pour la mesure choisie. */
export const valeurSeance = (s: SeanceExercice, mesure: MesureExercice): number => (mesure === 'rm' ? s.rm : mesure === 'poids' ? s.chargeMax : s.volume);
/** Comme la valeur s'écrit sur la courbe : la charge garde sa virgule (37,5), le reste est arrondi. */
const texteValeur = (v: number, mesure: MesureExercice) => (mesure === 'poids' && !Number.isInteger(v) ? v.toFixed(1).replace('.', ',') : formatNombre(v));

export function CourbeSeancesExercice({ seances, mesure, libelle, unite, couleur }: { seances: SeanceExercice[]; mesure: MesureExercice; libelle: string; unite: string; couleur: string }) {
  const p = usePalette();
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const [largeur, setLargeur] = useState(0);
  // Une entrée par séance qui a une valeur pour cette mesure ; le record, c'est une valeur qui bat tout ce qui précédait (jamais la première)
  let meilleur = 0;
  const points = seances
    .map((s) => ({ iso: s.iso, v: valeurSeance(s, mesure) }))
    .filter((s) => s.v > 0)
    .map((s) => {
      const record = meilleur > 0 && s.v > meilleur + 1e-9;
      meilleur = Math.max(meilleur, s.v);
      return { ...s, record };
    });

  const surMesure = (e: LayoutChangeEvent) => setLargeur(e.nativeEvent.layout.width);
  const pas = largeur / VISIBLES;
  const contenu = Math.max(largeur, points.length * pas);
  const valeurs = points.map((s) => s.v);
  const [min, max] = [Math.min(...valeurs), Math.max(...valeurs)];
  const marge = (max - min) * 0.15 || Math.max(1, max * 0.1);
  const [bas, haut] = [min - marge, max + marge];
  const hPlan = HAUTEUR - HAUT_PLAN - BAS_PLAN;
  const y = (v: number) => HAUT_PLAN + (1 - (v - bas) / (haut - bas)) * hPlan;
  const x = (i: number) => i * pas + pas / 2;

  const etiquette = points.length ? `Courbe : ${libelle}, ${points.length} séances, de ${texteValeur(points[0].v, mesure)} à ${texteValeur(points[points.length - 1].v, mesure)} ${unite}. Les 8 dernières sont visibles, glisse pour voir les plus anciennes.` : '';

  return (
    <View onLayout={surMesure}>
      {largeur > 0 && points.length > 0 ? (
        <ScrollView
          // Une nouvelle mesure = une nouvelle courbe : on repart des séances les plus récentes
          key={mesure}
          ref={defilement}
          horizontal
          showsHorizontalScrollIndicator={false}
          // À l'ouverture, on est sur les séances les plus récentes (à droite)
          onContentSizeChange={() => defilement.current?.scrollToEnd({ animated: false })}
          accessible
          accessibilityLabel={etiquette}
          style={styles.defilement}
        >
          <Svg width={contenu} height={HAUTEUR}>
            <Line x1={0} y1={HAUT_PLAN} x2={contenu} y2={HAUT_PLAN} stroke={p.trait} strokeWidth={1} />
            <Line x1={0} y1={HAUTEUR - BAS_PLAN} x2={contenu} y2={HAUTEUR - BAS_PLAN} stroke={p.trait} strokeWidth={1} />
            {points.length > 1 ? <Polyline points={points.map((s, i) => `${x(i)},${y(s.v)}`).join(' ')} fill="none" stroke={couleur} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /> : null}
            {points.map((s, i) => (
              <Circle key={`${s.iso}-${i}`} cx={x(i)} cy={y(s.v)} r={s.record ? 6 : 4.5} fill={s.record ? p.record : p.texteMuet} stroke={p.surface} strokeWidth={2} />
            ))}
            {points.map((s, i) => (
              <TexteSvg key={`v-${s.iso}-${i}`} x={x(i)} y={y(s.v) - 12} fontSize={12} fontFamily={police.texte600} fill={s.record ? p.texte : p.texteDoux} textAnchor="middle">
                {texteValeur(s.v, mesure)}
              </TexteSvg>
            ))}
            {points.map((s, i) => (
              <TexteSvg key={`d-${s.iso}-${i}`} x={x(i)} y={HAUTEUR - 12} fontSize={11} fontFamily={police.texte400} fill={p.texteMuet} textAnchor="middle">
                {jourMois(s.iso)}
              </TexteSvg>
            ))}
          </Svg>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ defilement: { height: HAUTEUR } });
