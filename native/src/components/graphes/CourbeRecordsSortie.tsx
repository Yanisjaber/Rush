import Svg, { Circle, Line, Path, Text as TexteSvg } from 'react-native-svg';
import { ZoneTactile } from '@/components/graphes/ZoneTactile';
import { indexDureeProche, texteDuree, type PointCourbe } from '@/data/bilan/records';
import { echelleAllure } from '@/data/bilan/records-course';
import { echelleRecadree } from '@/data/outils/echelle-records';
import { formatNum } from '@/data/outils/format';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La courbe des records d'une sortie (maquette 8 du 8 déc. 2026) : les meilleurs efforts de la sortie sur chaque durée, ton record de tous les temps en pointillés sur les mêmes durées.
// L'axe vertical est recadré sur ces valeurs (pas de zéro jusqu'au record sur 1 s) et l'axe des durées va de la première à la dernière durée de la sortie. On pose le doigt et on le glisse :
// un trait vertical suit, la lecture (valeur, record, pourcentage) est écrite au-dessus par l'écran, sans bulle sur la courbe.
interface Props {
  courbe: PointCourbe[];
  /** Les records de tous les temps (mêmes durées), en pointillés. */
  toutTemps: PointCourbe[];
  /** Course : les valeurs sont des vitesses, l'axe vertical écrit des allures. */
  course: boolean;
  /** Écrit une valeur d'axe : « 250 » en puissance, « 5'00" » en course. */
  formaterAxe: (v: number) => string;
  selection: number | null;
  onSelection: (index: number | null) => void;
  couleur: string;
  etiquette: string;
  /** Le doigt est (ou n'est plus) sur la courbe : l'écran suspend le balayage des pages. */
  onGlisse?: (actif: boolean) => void;
}

const LARGEUR = 330;
const HAUTEUR = 190;
const GAUCHE = 42;
const DROITE = 12;
const HAUT = 12;
const BAS = 26;
/** Les durées qu'on écrit sous l'axe, si elles sont dans la plage et assez espacées. */
const REPERES_DUREE = [30, 60, 120, 300, 600, 1200, 1800, 3600, 7200, 10800, 18000];

export function CourbeRecordsSortie({ courbe, toutTemps, course, formaterAxe, selection, onSelection, couleur, etiquette, onGlisse }: Props) {
  const p = usePalette();
  const a = courbe.filter((pt) => pt.top.length).map((pt) => ({ duree: pt.duree, valeur: pt.top[0].valeur }));
  if (a.length < 2) return null;
  const mini = a[0].duree;
  const maxi = a[a.length - 1].duree;
  // Le record sur les mêmes durées que la sortie : le record sur 1 s n'a rien à faire ici (il écraserait la courbe)
  const b = toutTemps.filter((pt) => pt.top.length && pt.duree >= mini && pt.duree <= maxi).map((pt) => ({ duree: pt.duree, valeur: pt.top[0].valeur }));
  const toutes = [...a, ...b].map((pt) => pt.valeur);
  const echelle = course ? echelleAllure([[...a.map((q) => ({ top: [{ valeur: q.valeur }] })), ...b.map((q) => ({ top: [{ valeur: q.valeur }] }))]]) : echelleRecadree(toutes);
  if (!echelle) return null;
  const x = (s: number) => GAUCHE + ((Math.log(s) - Math.log(mini)) / (Math.log(maxi) - Math.log(mini))) * (LARGEUR - GAUCHE - DROITE);
  const secondesDeX = (px: number) => Math.exp(Math.log(mini) + ((px - GAUCHE) / (LARGEUR - GAUCHE - DROITE)) * (Math.log(maxi) - Math.log(mini)));
  const etendue = Math.max(1e-6, echelle.max - echelle.min);
  const y = (v: number) => HAUTEUR - BAS - ((v - echelle.min) / etendue) * (HAUTEUR - BAS - HAUT);
  const trace = (pts: { duree: number; valeur: number }[]) => pts.map((pt, i) => `${i ? 'L' : 'M'}${x(pt.duree).toFixed(1)} ${y(pt.valeur).toFixed(1)}`).join(' ');
  // Les durées écrites : au moins 46 pt entre deux, et jamais collées au bord
  const reperes: number[] = [];
  for (const s of REPERES_DUREE) {
    if (s < mini || s > maxi) continue;
    if (reperes.every((r) => Math.abs(x(s) - x(r)) >= 46) && x(s) > GAUCHE + 10 && x(s) < LARGEUR - DROITE - 10) reperes.push(s);
  }
  const choisi = selection != null ? courbe[selection] : null;
  const xs = choisi ? x(choisi.duree) : 0;
  const ys = choisi && choisi.top.length ? y(choisi.top[0].valeur) : 0;
  const recordChoisi = choisi ? b.find((q) => q.duree === choisi.duree) : undefined;
  const lignes = [echelle.min, ...echelle.reperes.filter((r) => r > echelle.min + 1e-9)];
  return (
    <ZoneTactile selection={selection} onSelection={onSelection} onGlisse={onGlisse} indexDe={(px, largeur) => (courbe.length ? indexDureeProche(courbe, secondesDeX((px / largeur) * LARGEUR)) : null)}>
      <Svg width="100%" viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} style={{ aspectRatio: LARGEUR / HAUTEUR }} accessible accessibilityRole="image" accessibilityLabel={etiquette}>
        {lignes.map((v) => (
          <Line key={v} x1={GAUCHE - 4} x2={LARGEUR - DROITE} y1={y(v)} y2={y(v)} stroke={p.trait} strokeWidth={1} />
        ))}
        {lignes.map((v) => (
          <TexteSvg key={`v${v}`} x={GAUCHE - 8} y={y(v) + 3} fontSize={9.5} fontFamily={police.texte400} fill={p.texteMuet} textAnchor="end">
            {course ? formaterAxe(v) : formatNum(v, 0)}
          </TexteSvg>
        ))}
        {reperes.map((s) => (
          <TexteSvg key={s} x={x(s)} y={HAUTEUR - 8} fontSize={10} fontFamily={police.texte400} fill={p.texteDoux} textAnchor="middle">
            {texteDuree(s)}
          </TexteSvg>
        ))}
        {b.length > 1 ? <Path d={trace(b)} fill="none" stroke={p.texteMuet} strokeWidth={1.6} strokeDasharray="4 3" strokeLinejoin="round" strokeLinecap="round" /> : null}
        <Path d={`${trace(a)} L${x(maxi).toFixed(1)} ${y(echelle.min).toFixed(1)} L${x(mini).toFixed(1)} ${y(echelle.min).toFixed(1)} Z`} fill={couleur} fillOpacity={0.13} />
        <Path d={trace(a)} fill="none" stroke={couleur} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {a.map((pt) => (
          <Circle key={pt.duree} cx={x(pt.duree)} cy={y(pt.valeur)} r={3} fill={p.surface} stroke={couleur} strokeWidth={2} />
        ))}
        {choisi && choisi.top.length ? (
          <>
            {/* Le curseur : un trait vertical, le point de la sortie plein, celui de ton record creux */}
            <Line x1={xs} x2={xs} y1={HAUT - 4} y2={HAUTEUR - BAS} stroke={p.texte} strokeWidth={1.2} />
            {recordChoisi ? <Circle cx={xs} cy={y(recordChoisi.valeur)} r={4} fill={p.surface} stroke={p.texteMuet} strokeWidth={1.6} /> : null}
            <Circle cx={xs} cy={ys} r={6} fill={couleur} stroke={p.surface} strokeWidth={2} />
          </>
        ) : null}
      </Svg>
    </ZoneTactile>
  );
}
