import { useMemo } from 'react';
import Svg, { ClipPath, Circle, Defs, Line, Path, Rect, Text as TexteSvg } from 'react-native-svg';
import { ZoneTactile } from '@/components/graphes/ZoneTactile';
import { texteDuree, type PointCourbe } from '@/data/bilan/records';
import { echelleAllure } from '@/data/bilan/records-course';
import { echelleRecadree } from '@/data/outils/echelle-records';
import { indexSeconde, recordADuree, type EffortsSeconde } from '@/data/outils/efforts-seconde';
import { formatNum } from '@/data/outils/format';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La courbe des records d'une sortie (maquette 8 du 8 déc. 2026), seconde par seconde : la meilleure moyenne de la sortie sur chaque durée (1 s, 2 s, 3 s…), ton record de tous les temps en pointillés.
// L'axe vertical est recadré sur la sortie (pas de zéro jusqu'au record sur 1 s : un record plus haut que le cadre sort simplement du dessin). On pose le doigt et on le glisse : un trait vertical suit
// seconde après seconde, la lecture (valeur, record, pourcentage) est écrite au-dessus par l'écran.
interface Props {
  efforts: EffortsSeconde;
  /** Les records de tous les temps (une soixantaine de durées), en pointillés. */
  toutTemps: PointCourbe[];
  /** Course : les valeurs sont des vitesses, l'axe vertical écrit des allures. */
  course: boolean;
  /** Écrit une valeur d'axe : « 250 » en puissance, « 5'00" » en course. */
  formaterAxe: (v: number) => string;
  /** L'indice (dans `efforts`) de la durée choisie, ou null. */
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
const REPERES_DUREE = [10, 30, 60, 120, 300, 600, 1200, 1800, 3600, 7200, 10800, 18000];

export function CourbeRecordsSortie({ efforts, toutTemps, course, formaterAxe, selection, onSelection, couleur, etiquette, onGlisse }: Props) {
  const p = usePalette();
  const { durees, valeurs } = efforts;
  const mini = durees[0];
  const maxi = durees[durees.length - 1];
  // L'axe horizontal est logarithmique, mais la partie avant 1 min (1 s à 1 min = 6 décades de secondes serrées) est comprimée au quart de la largeur : le reste va aux durées longues.
  const L = LARGEUR - GAUCHE - DROITE;
  const coupe = mini < 60 && maxi > 60;
  const PART_COURT = 0.25;
  const frac = (s: number): number => {
    if (!coupe) return (Math.log(s) - Math.log(mini)) / (Math.log(maxi) - Math.log(mini));
    if (s <= 60) return PART_COURT * ((Math.log(s) - Math.log(mini)) / (Math.log(60) - Math.log(mini)));
    return PART_COURT + (1 - PART_COURT) * ((Math.log(s) - Math.log(60)) / (Math.log(maxi) - Math.log(60)));
  };
  const x = (s: number) => GAUCHE + frac(s) * L;
  const secondesDeX = (px: number) => {
    const f = Math.min(1, Math.max(0, (px - GAUCHE) / L));
    if (!coupe) return Math.exp(Math.log(mini) + f * (Math.log(maxi) - Math.log(mini)));
    if (f <= PART_COURT) return Math.exp(Math.log(mini) + (f / PART_COURT) * (Math.log(60) - Math.log(mini)));
    return Math.exp(Math.log(60) + ((f - PART_COURT) / (1 - PART_COURT)) * (Math.log(maxi) - Math.log(60)));
  };
  // L'axe vertical : sur la sortie seule. Le record, souvent bien plus haut sur les durées courtes, sort du cadre (rogné) au lieu d'écraser la courbe.
  const echelle = useMemo(() => (course ? echelleAllure([durees.map((_, i) => ({ top: [{ valeur: valeurs[i] }] }))]) : echelleRecadree(valeurs)), [course, durees, valeurs]);
  // Le tracé : un point de la courbe tous les ~1,2 pt d'écran (milliers de secondes, inutile de tout dessiner)
  const dessin = useMemo(() => {
    const idx: number[] = [];
    let dernier = -Infinity;
    for (let i = 0; i < durees.length; i++) {
      const px = x(durees[i]);
      if (i === 0 || i === durees.length - 1 || px - dernier >= 1.2) {
        idx.push(i);
        dernier = px;
      }
    }
    return idx;
  }, [durees, mini, maxi, coupe]);
  if (!echelle) return null;
  const etendue = Math.max(1e-6, echelle.max - echelle.min);
  const y = (v: number) => HAUTEUR - BAS - ((v - echelle.min) / etendue) * (HAUTEUR - BAS - HAUT);
  const sortie = dessin.map((i, k) => `${k ? 'L' : 'M'}${x(durees[i]).toFixed(1)} ${y(valeurs[i]).toFixed(1)}`).join(' ');
  // Les records de tous les temps, sur la plage de la sortie : on relie les durées connues, plus les deux bords
  const bornes = [mini, ...toutTemps.filter((q) => q.top.length && q.duree > mini && q.duree < maxi).map((q) => q.duree), maxi];
  const recordPts = bornes.flatMap((d) => {
    const r = recordADuree(toutTemps, d);
    return r ? [{ duree: d, valeur: r.valeur }] : [];
  });
  const record = recordPts.map((q, i) => `${i ? 'L' : 'M'}${x(q.duree).toFixed(1)} ${y(q.valeur).toFixed(1)}`).join(' ');
  const reperes: number[] = [];
  for (const s of REPERES_DUREE) {
    if (s < mini || s > maxi) continue;
    if (reperes.every((r) => Math.abs(x(s) - x(r)) >= 46) && x(s) > GAUCHE + 10 && x(s) < LARGEUR - DROITE - 10) reperes.push(s);
  }
  const choisi = selection != null ? selection : null;
  const xs = choisi != null ? x(durees[choisi]) : 0;
  const ys = choisi != null ? y(valeurs[choisi]) : 0;
  const recordChoisi = choisi != null ? recordADuree(toutTemps, durees[choisi]) : null;
  const lignes = [echelle.min, ...echelle.reperes.filter((r) => r > echelle.min + 1e-9)];
  return (
    <ZoneTactile sansBascule selection={selection} onSelection={onSelection} onGlisse={onGlisse} indexDe={(px, largeur) => indexSeconde(efforts, secondesDeX((px / largeur) * LARGEUR))}>
      <Svg width="100%" viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} style={{ aspectRatio: LARGEUR / HAUTEUR }} accessible accessibilityRole="image" accessibilityLabel={etiquette}>
        <Defs>
          <ClipPath id="cadre">
            <Rect x={GAUCHE - 4} y={HAUT - 4} width={LARGEUR - GAUCHE - DROITE + 4} height={HAUTEUR - BAS - HAUT + 4} />
          </ClipPath>
        </Defs>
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
        <Path clipPath="url(#cadre)" d={`${sortie} L${x(maxi).toFixed(1)} ${y(echelle.min).toFixed(1)} L${x(mini).toFixed(1)} ${y(echelle.min).toFixed(1)} Z`} fill={couleur} fillOpacity={0.13} />
        {recordPts.length > 1 ? <Path clipPath="url(#cadre)" d={record} fill="none" stroke={p.texteMuet} strokeWidth={1.6} strokeDasharray="4 3" strokeLinejoin="round" strokeLinecap="round" /> : null}
        <Path d={sortie} fill="none" stroke={couleur} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        {choisi != null ? (
          <>
            {/* Le curseur : un trait vertical, le point de la sortie plein, celui de ton record creux (s'il est dans le cadre) */}
            <Line x1={xs} x2={xs} y1={HAUT - 4} y2={HAUTEUR - BAS} stroke={p.texte} strokeWidth={1.2} />
            {recordChoisi && y(recordChoisi.valeur) >= HAUT - 4 ? <Circle cx={xs} cy={y(recordChoisi.valeur)} r={4} fill={p.surface} stroke={p.texteMuet} strokeWidth={1.6} /> : null}
            <Circle cx={xs} cy={ys} r={6} fill={couleur} stroke={p.surface} strokeWidth={2} />
          </>
        ) : null}
      </Svg>
    </ZoneTactile>
  );
}
