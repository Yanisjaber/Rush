import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as TexteSvg } from 'react-native-svg';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le cumul de toute la vie : une seule courbe qui monte, semaine après semaine, avec une graduation à chaque janvier.
// Poser le doigt dessus (et le faire glisser) déplace une ligne : la date et la valeur s'écrivent au-dessus.
interface Props {
  dates: string[];
  valeurs: number[];
  formater: (valeur: number) => string;
  /** Phrase lue par VoiceOver à la place du dessin. */
  titre: string;
}

const L = 340;
const H = 190;
const MARGE_GAUCHE_MIN = 6; // sans graduations écrites
const DROITE = 8;
const HAUT = 12;
const BAS = 22;
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const libelleDate = (iso: string) => `${Number(iso.slice(8, 10))} ${MOIS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

export function CumulTout({ dates, valeurs, formater, titre }: Props) {
  const p = usePalette();
  const [largeur, setLargeur] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const g = useMemo(() => {
    const n = valeurs.length;
    // L'échelle colle à la courbe : un pas rond (1, 2, 2,5 ou 5 fois une puissance de 10) qui donne au plus 5 graduations, et le haut est le premier multiple au-dessus du maximum
    // (33 → 4 graduations de 10, haut 40 ; le haut en multiple de 3 donnait 45 et du vide au-dessus de la courbe)
    const maxi = Math.max(0, ...valeurs);
    let pas = 1;
    for (let puissance = 1; ; puissance *= 10) {
      const trouve = [1, 2, 2.5, 5, 10].map((m) => m * puissance).find((c) => Number.isInteger(c) && Math.ceil(maxi / c) <= 5);
      if (trouve) {
        pas = trouve;
        break;
      }
    }
    const nGrad = Math.max(1, Math.ceil(maxi / pas));
    const haut = nGrad * pas;
    // Les valeurs des graduations s'écrivent dans une marge à gauche (la courbe ne les traverse plus) : sa largeur suit la plus longue (« 1 000 » est plus large que « 15 »)
    const plusLong = Math.max(...Array.from({ length: nGrad }, (_, i) => Math.round((i + 1) * pas).toLocaleString('fr-FR').length));
    const GAUCHE = Math.max(MARGE_GAUCHE_MIN, 8 + plusLong * 6);
    const x = (i: number) => GAUCHE + (n > 1 ? (i / (n - 1)) * (L - GAUCHE - DROITE) : 0);
    const y = (v: number) => H - BAS - (v / haut) * (H - BAS - HAUT);
    const ligne = valeurs.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const aire = n ? `${ligne} L${x(n - 1).toFixed(1)},${H - BAS} L${x(0).toFixed(1)},${H - BAS} Z` : '';
    // Une graduation au 1er janvier de chaque année ; l'année du début s'écrit tout à gauche seulement s'il reste la place avant la suivante (sinon les deux se chevauchent)
    const janviers = dates.map((d, i) => ({ d, i })).filter(({ d }, k, tout) => k > 0 && d.slice(0, 4) !== tout[k - 1].d.slice(0, 4)).map(({ d, i }) => ({ annee: d.slice(0, 4), x: x(i), ancre: 'middle' as 'middle' | 'start' }));
    // L'année du début est celle du lundi de la première semaine (son dimanche peut déjà être en janvier)
    const anneeDebut = dates.length ? new Date(new Date(`${dates[0]}T12:00:00`).getTime() - 6 * 86400000).getFullYear() : 0;
    const debut = dates.length ? { annee: String(anneeDebut), x: GAUCHE, ancre: 'start' as const } : null;
    const annees = debut && (!janviers.length || janviers[0].x - debut.x > 36) ? [debut, ...janviers] : janviers;
    const graduations = Array.from({ length: nGrad }, (_, i) => ({ valeur: (i + 1) * pas, y: y((i + 1) * pas) }));
    return { x, y, ligne, aire, annees, graduations, n, gauche: GAUCHE };
  }, [dates, valeurs]);
  const toucher = (px: number) => {
    if (!largeur || !g.n) return;
    const t = (px / largeur) * L;
    setChoix(Math.max(0, Math.min(g.n - 1, Math.round(((t - g.gauche) / (L - g.gauche - DROITE)) * (g.n - 1)))));
  };
  const i = choix ?? g.n - 1;
  if (!g.n) return null;
  return (
    <View>
      <Text style={[typo.petit, styles.lecture, { color: choix == null ? p.texteMuet : p.texte }]} accessibilityLiveRegion="none">
        {choix == null ? "Aujourd'hui" : libelleDate(dates[i])} : {formater(valeurs[i])}
      </Text>
      <View
        onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
        onTouchStart={(e) => toucher(e.nativeEvent.locationX)}
        onTouchMove={(e) => toucher(e.nativeEvent.locationX)}
        onTouchEnd={() => setChoix(null)}
        onTouchCancel={() => setChoix(null)}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${titre} : ${formater(valeurs[g.n - 1])} depuis le ${libelleDate(dates[0])}`}
      >
        <Svg width="100%" viewBox={`0 0 ${L} ${H}`} style={{ aspectRatio: L / H }}>
          {g.graduations.map((gr) => (
            <Line key={gr.valeur} x1={g.gauche} x2={L - DROITE} y1={gr.y} y2={gr.y} stroke={p.trait} strokeWidth={1} />
          ))}
          <Line x1={g.gauche} x2={L - DROITE} y1={H - BAS} y2={H - BAS} stroke={p.trait} strokeWidth={1} />
          {g.graduations.map((gr) => (
            <TexteSvg key={`v${gr.valeur}`} x={g.gauche - 6} y={gr.y + 3} fontSize={9.5} fontFamily={police.texte400} fill={p.texteMuet} textAnchor="end">
              {Math.round(gr.valeur).toLocaleString('fr-FR')}
            </TexteSvg>
          ))}
          {g.annees.map((a) => (
            <TexteSvg key={a.annee} x={a.ancre === 'start' ? a.x : Math.min(L - 14, Math.max(14, a.x))} y={H - 6} fontSize={10} fontFamily={police.texte400} fill={p.texteMuet} textAnchor={a.ancre}>
              {a.annee}
            </TexteSvg>
          ))}
          <Path d={g.aire} fill={p.texte} opacity={0.08} />
          <Path d={g.ligne} fill="none" stroke={p.texte} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
          {choix != null ? <Line x1={g.x(i)} x2={g.x(i)} y1={HAUT} y2={H - BAS} stroke={p.texte} strokeWidth={1.5} /> : null}
          <Circle cx={g.x(i)} cy={g.y(valeurs[i])} r={4.5} fill={p.texte} stroke={p.texte} strokeWidth={1.8} />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lecture: { minHeight: 20, marginBottom: 4, textAlign: 'center' },
});
