import Svg, { Circle, Line, Path, Text as TexteSvg } from 'react-native-svg';
import { ZoneTactile } from '@/components/graphes/ZoneTactile';
import { echelleRonde } from '@/data/outils/echelle';
import { formatNum } from '@/data/outils/format';
import { DUREE_MAX, DUREE_MIN, indexDureeProche, type PointCourbe } from '@/data/bilan/records';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La courbe des meilleurs efforts : la meilleure valeur de chaque durée (la puissance, la FC, la cadence…), de 1 s ou 1 min à 5 h, les durées sur une échelle logarithmique (comme partout en cyclisme : les efforts courts seraient
// sinon écrasés). La courbe pleine est la période choisie, les pointillés l'autre période. Poser le doigt (ou le faire glisser) choisit une durée : un point et un trait la marquent.
interface Props {
  courbe: PointCourbe[];
  /** L'autre période, en pointillés. */
  autre?: PointCourbe[];
  /** Une valeur écrite avec son unité (« 357 W ») : pour les valeurs des repères et pour la bulle. */
  formater: (v: number) => string;
  /** La plus courte durée de l'axe : 1 s pour la plupart des signaux, 30 s pour la VAM et la descente (en dessous, il n'y a rien à montrer). */
  dureeMin?: number;
  /** L'axe des valeurs ne part pas de zéro (la FC, la cadence) : sinon la courbe, qui reste entre 130 et 190, serait écrasée en haut. */
  serre?: boolean;
  /** L'axe horizontal quand ce n'est pas une durée de 1 s à 5 h (la course : des distances de 400 m au marathon) : ses bornes, les repères écrits sous l'axe, les points marqués et la façon d'écrire une position. */
  axe?: AxeCourbe;
  /** L'axe vertical imposé (la course : des allures rondes comme 5'00" et 6'00", qui ne tombent pas sur des vitesses rondes) : ses bornes et les valeurs des repères ; sans lui, l'échelle se calcule d'après les valeurs. */
  echelleY?: { min: number; max: number; reperes: number[] };
  /** Une valeur de l'axe vertical écrite sur ses repères (par défaut un nombre : « 357 ») ; la course y écrit des allures. */
  formaterAxe?: (v: number) => string;
  /** La durée touchée (indice dans `courbe`), ou null. */
  selection: number | null;
  onSelection: (index: number | null) => void;
  couleur: string;
  /** Phrase lue par VoiceOver à la place du dessin. */
  etiquette: string;
}

/** Un axe horizontal logarithmique : de `min` à `max`, avec ses repères écrits, les points marqués d'une valeur (`cles`) et la façon d'écrire une position (« 5 km », « 20 min »). */
export interface AxeCourbe {
  min: number;
  max: number;
  reperes: [number, string][];
  cles: number[];
  texte: (v: number) => string;
  /** Axe horizontal linéaire au lieu de logarithmique (la muscu : des répétitions de 1 à 12, que le logarithme écraserait vers la droite). */
  lineaire?: boolean;
}

const LARGEUR = 330;
const HAUTEUR = 210;
const GAUCHE = 40;
const DROITE = 10;
const HAUT = 14;
const BAS = 26; // la ligne de base, au-dessus des durées écrites
const REPERES_DUREE: [number, string][] = [
  [1, '1 s'],
  [10, '10 s'],
  [60, '1 min'],
  [600, '10 min'],
  [3600, '1 h'],
  [18000, '5 h'],
];

export function CourbeEfforts({ courbe, autre, selection, onSelection, couleur, etiquette, formater: _formater, dureeMin = DUREE_MIN, serre = false, axe, formaterAxe, echelleY }: Props) {
  const p = usePalette();
  const mini = axe ? axe.min : dureeMin;
  const maxi = axe ? axe.max : DUREE_MAX;
  const texteAxeY = formaterAxe ?? ((v: number) => formatNum(v, 0));
  // Axe logarithmique ; pour les durées (pas de `axe` imposé), la partie avant 1 min est comprimée au quart de la largeur (comme les records d'une sortie)
  const L = LARGEUR - GAUCHE - DROITE;
  const coupe = !axe && mini < 60 && maxi > 60;
  const PART_COURT = 0.25;
  const frac = (v: number): number => {
    if (axe?.lineaire) return (v - mini) / (maxi - mini);
    if (!coupe) return (Math.log(v) - Math.log(mini)) / (Math.log(maxi) - Math.log(mini));
    if (v <= 60) return PART_COURT * ((Math.log(v) - Math.log(mini)) / (Math.log(60) - Math.log(mini)));
    return PART_COURT + (1 - PART_COURT) * ((Math.log(v) - Math.log(60)) / (Math.log(maxi) - Math.log(60)));
  };
  const x = (secondes: number) => GAUCHE + frac(secondes) * L;
  /** La durée sous un point de l'axe (le contraire de x), pour le toucher. */
  const secondesDeX = (px: number) => {
    const f = Math.min(1, Math.max(0, (px - GAUCHE) / L));
    if (axe?.lineaire) return mini + f * (maxi - mini);
    if (!coupe) return Math.exp(Math.log(mini) + f * (Math.log(maxi) - Math.log(mini)));
    if (f <= PART_COURT) return Math.exp(Math.log(mini) + (f / PART_COURT) * (Math.log(60) - Math.log(mini)));
    return Math.exp(Math.log(60) + ((f - PART_COURT) / (1 - PART_COURT)) * (Math.log(maxi) - Math.log(60)));
  };
  const meilleurs = (c: PointCourbe[]) => c.filter((pt) => pt.top.length).map((pt) => ({ duree: pt.duree, valeur: pt.top[0].valeur }));
  const a = meilleurs(courbe);
  const b = autre ? meilleurs(autre) : [];
  const valeurs = [...a.map((pt) => pt.valeur), ...b.map((pt) => pt.valeur)];
  // Axe « serré » : il part d'un peu sous la plus basse valeur (une dizaine ronde), pas de zéro
  const plancher = echelleY ? echelleY.min : serre && valeurs.length ? Math.max(0, Math.floor((Math.min(...valeurs) * 0.85) / 10) * 10) : 0;
  const { haut, pas } = echelleRonde(Math.max(0, Math.max(0, ...valeurs) - plancher));
  const etendue = echelleY ? Math.max(1e-6, echelleY.max - echelleY.min) : Math.max(1, haut);
  const y = (w: number) => HAUTEUR - BAS - ((w - plancher) / etendue) * (HAUTEUR - BAS - HAUT);
  const trace = (pts: { duree: number; valeur: number }[]) => pts.map((pt, i) => `${i ? 'L' : 'M'}${x(pt.duree).toFixed(1)} ${y(pt.valeur).toFixed(1)}`).join(' ');
  const reperes = echelleY ? echelleY.reperes.filter((v) => v > plancher + 1e-9) : pas > 0 ? [pas, 2 * pas, 3 * pas].map((k) => plancher + k) : [];
  // Les durées écrites sous l'axe ; quand l'axe commence à 30 s, la première est « 30 s »
  const reperesDuree: [number, string][] = axe ? axe.reperes : [...(dureeMin >= 30 ? ([[30, '30 s']] as [number, string][]) : []), ...REPERES_DUREE.filter(([s]) => s >= dureeMin && !(dureeMin >= 30 && s === 30))];
  const choisi = selection != null ? courbe[selection] : null;
  const pointX = choisi ? x(choisi.duree) : 0;
  const pointY = choisi && choisi.top.length ? y(choisi.top[0].valeur) : 0;
  const dessin = (
    <Svg width="100%" viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} style={{ aspectRatio: LARGEUR / HAUTEUR }} accessible accessibilityRole="image" accessibilityLabel={etiquette}>
      {[plancher, ...reperes].map((w) => (
        <Line key={w} x1={GAUCHE - 4} x2={LARGEUR - DROITE} y1={y(w)} y2={y(w)} stroke={p.trait} strokeWidth={1} />
      ))}
      {[plancher, ...reperes].map((w) => (
        <TexteSvg key={`v${w}`} x={GAUCHE - 8} y={y(w) + 3} fontSize={9.5} fontFamily={police.texte400} fill={p.texteMuet} textAnchor="end">
          {texteAxeY(w)}
        </TexteSvg>
      ))}
      {reperesDuree.map(([s, t]) => (
        <TexteSvg key={s} x={x(s)} y={HAUTEUR - 8} fontSize={10} fontFamily={police.texte400} fill={p.texteDoux} textAnchor="middle">
          {t}
        </TexteSvg>
      ))}
      {b.length > 1 ? <Path d={trace(b)} fill="none" stroke={p.texteMuet} strokeWidth={1.6} strokeDasharray="4 3" strokeLinejoin="round" strokeLinecap="round" /> : null}
      {a.length > 1 ? <Path d={`${trace(a)} L${x(a[a.length - 1].duree).toFixed(1)} ${y(plancher)} L${x(a[0].duree).toFixed(1)} ${y(plancher)} Z`} fill={couleur} fillOpacity={0.13} /> : null}
      {a.length ? <Path d={trace(a)} fill="none" stroke={couleur} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" /> : null}
      {choisi && choisi.top.length ? (
        <>
          {/* Le curseur : un trait vertical et le point de la courbe (même dessin que les records d'une sortie) */}
          <Line x1={pointX} x2={pointX} y1={HAUT - 4} y2={HAUTEUR - BAS} stroke={p.texte} strokeWidth={1.2} />
          <Circle cx={pointX} cy={pointY} r={6} fill={couleur} stroke={p.surface} strokeWidth={2} />
        </>
      ) : null}
    </Svg>
  );
  return (
    <ZoneTactile sansBascule selection={selection} onSelection={onSelection} indexDe={(px, largeur) => (courbe.length ? indexDureeProche(courbe, secondesDeX((px / largeur) * LARGEUR)) : null)}>
      {dessin}
    </ZoneTactile>
  );
}
