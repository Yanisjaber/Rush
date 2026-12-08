import { memo, useMemo, useRef, useState, type ComponentRef, type ReactElement } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import type { CourbesSortie } from '@/data/outils/courbes-sortie';
import { cheminDroit, fenetre, finDepuisTranches, indiceLePlusProche, indicesAdessiner, lisserSelonZoom, portionMin } from '@/data/outils/courbes-fines';
import { formatAllure, formatAllure100m, formatDureePrecise, formatKm, formatNombre } from '@/data/outils/format';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les courbes de la sortie l'une sous l'autre (allure ou vitesse, cœur, puissance, cadence), sur le même axe de distance : un seul curseur,
// qu'on glisse au doigt, donne la valeur de chaque mesure au même endroit.
// Les courbes sont SECONDE PAR SECONDE (un point par échantillon de la montre, jamais moyenné ni lissé) et tracées en segments droits.
// Quand la vue contient plus de points que de pixels, on garde pour chaque colonne de pixels le premier, le plus bas, le plus haut et le dernier point : les pics restent entiers.
// Le relief (altitude) est dessiné en silhouette derrière chaque courbe, et la puissance, l'allure et le cœur sont posés sur leurs zones colorées.
// Un doigt : le curseur commun. Deux doigts : on entoure une portion ; quand on les lève, les courbes se recalculent sur cette portion (moyenne à gauche, max à droite,
// et distance / vitesse de la portion dans la barre du haut). On peut zoomer jusqu'à une portion de 50 m. « Tout voir » (double toucher) revient à la sortie entière.
interface Props {
  courbes: CourbesSortie;
  /** Distance de la sortie (km), si les flux n'en ont pas. */
  km: number | null;
  /** Course : l'allure ; vélo : la vitesse. */
  rythme: 'allure' | 'vitesse';
  couleur: string;
  /** Natation : pas de relief (l'eau n'a pas d'altitude, la montre en invente) : ni silhouette grise derrière les courbes, ni pente ni D+. */
  sansRelief?: boolean;
  /** Natation : l'allure s'écrit au 100 m (et non au km). */
  parCentMetres?: boolean;
  /** La durée de la sortie (s), pour le laps de temps d'une portion quand les flux n'ont pas de temps. */
  dureeS?: number | null;
  /** La hauteur disponible pour tout le bloc (barre du haut, courbes, axe) : les courbes s'y adaptent. */
  hauteur: number;
  /**
   * Début des zones Z2, Z3… (dans l'unité de la courbe : bpm, W, s/km), en ordre croissant des valeurs, pour colorer le fond de la courbe par zone.
   * Une courbe sans entrée n'a pas de bandes (pas de FC max, de FTP ou de seuil).
   */
  bandes?: Partial<Record<'fc' | 'watts' | 'allure', number[]>>;
  /** Le doigt est posé sur les courbes : l'écran suspend le balayage des pages. */
  onGlisse?: (actif: boolean) => void;
}

const MARGE = 6;
const ENTETE = 20; // une ligne par courbe : moyenne à gauche, nom au milieu, max à droite
const HAUT_BARRE = 26; // la barre du haut : conseil de geste, ou les données de la portion zoomée
const HAUT_AXE = 16;
const HAUT_SERIE_MAX = 130; // une courbe ne dépasse jamais cette hauteur : seule, elle ne devient pas un énorme carré
const ECART_MIN = 0.05; // une portion entourée à deux doigts fait au moins 5 % de la vue
const VITESSE_MOUVEMENT = 0.8; // m/s : en dessous, on est à l'arrêt (la moyenne de vitesse et d'allure ne compte pas les arrêts)
const PAS_DENIVELE = 10; // le D+ d'une portion se calcule de 10 points en 10 points : la montre bruite l'altitude d'une seconde à l'autre

interface Serie {
  cle: string;
  titre: string;
  valeurs: number[];
  couleur: string;
  /** Valeur lisible pour un point (v), la moyenne ou le max. */
  texte: (v: number) => string;
  /** Sens inversé : la plus petite valeur en haut (l'allure : plus c'est rapide, plus c'est haut) ; le « max » est alors la valeur la plus basse (l'allure la plus rapide). */
  inverse?: boolean;
}

interface TraceProps {
  f: number[];
  valeurs: number[];
  ia: number;
  ib: number;
  /** La vue, de 0 à 1 le long de la sortie. */
  de: number;
  a: number;
  largeur: number;
  hauteur: number;
  bas: number;
  haut: number;
  inverse: boolean;
  trait: string;
  /** La silhouette du relief (déjà calculée, la même pour toutes les courbes). */
  relief: string | null;
  couleurRelief: string;
  /** Début des zones, dans l'unité de la courbe. */
  zones: number[] | undefined;
  couleurZones: string;
}

/** Une courbe : le relief derrière, les bandes de zones, puis le tracé seconde par seconde. Ne se redessine que si la vue change (pas à chaque mouvement du curseur). */
const TraceSerie = memo(function TraceSerie({ f, valeurs, ia, ib, de, a, largeur, hauteur, bas, haut, inverse, trait, relief, couleurRelief, zones, couleurZones }: TraceProps) {
  const l = largeur - 2 * MARGE;
  const signe = inverse ? -1 : 1;
  const [lo, hi] = [Math.min(signe * bas, signe * haut), Math.max(signe * bas, signe * haut)];
  const ecart = hi - lo || 1;
  const px = (fi: number) => MARGE + Math.min(1, Math.max(0, (fi - de) / (a - de || 1))) * l;
  const py = (v: number) => hauteur - MARGE - ((signe * v - lo) / ecart) * (hauteur - 2 * MARGE);
  const colonnes = Math.max(1, Math.floor(l));
  const lisses = lisserSelonZoom(valeurs, ia, ib, colonnes); // un peu lissé en vue d'ensemble, brut dès qu'on zoome
  const indices = indicesAdessiner(f, lisses, ia, ib, colonnes);
  const chemin = cheminDroit(indices.map((k) => [px(f[k]), py(lisses[k])] as const));

  // Les bandes de zones derrière la courbe : la couleur du sport, de plus en plus soutenue de la zone 1 (en bas) à la dernière.
  // Les valeurs de l'axe suivent la courbe : pour l'allure (sens inversé), les zones rapides sont en haut.
  let bandes: ReactElement[] | null = null;
  if (zones?.length) {
    const y = (val: number) => MARGE + (1 - (Math.min(hi, Math.max(lo, signe * val)) - lo) / ecart) * (hauteur - 2 * MARGE);
    const bornes = [...zones].sort((x, z) => signe * (x - z));
    const nb = bornes.length + 1;
    bandes = [];
    for (let k = 0; k < nb; k++) {
      // La zone k va de bornes[k-1] à bornes[k] ; la première touche le bas du cadre, la dernière le haut
      const yHaut = k === nb - 1 ? 0 : y(bornes[k]);
      const yBas = k === 0 ? hauteur : y(bornes[k - 1]);
      if (yBas - yHaut > 0.5) bandes.push(<Rect key={k} x={0} y={yHaut} width={largeur} height={yBas - yHaut} fill={couleurZones} opacity={0.1 + (k * 0.55) / Math.max(1, nb - 1)} />);
    }
  }
  return (
    <Svg width={largeur} height={hauteur} pointerEvents="none">
      {relief ? <Path d={relief} fill={couleurRelief} opacity={0.9} /> : null}
      {bandes}
      <Path d={chemin} fill="none" stroke={trait} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  );
});

export function GraphesSynchro({ courbes, km, rythme, couleur, sansRelief = false, parCentMetres = false, dureeS, hauteur, bandes, onGlisse }: Props) {
  const p = usePalette();
  const [largeur, setLargeur] = useState(0);
  const [fraction, setFraction] = useState<number | null>(null); // le curseur à un doigt, dans la vue
  const [sel, setSel] = useState<[number, number] | null>(null); // la portion qu'on entoure à deux doigts, dans la vue
  const [vue, setVue] = useState<[number, number]>([0, 1]); // la partie de la sortie affichée (0 à 1 = tout)
  const bloc = useRef<ComponentRef<typeof View>>(null);
  const gauche = useRef(0); // le bord gauche du bloc à l'écran : pageX est stable d'un bout à l'autre du geste, locationX saute d'un élément à l'autre
  const geste = useRef<'curseur' | 'plage' | null>(null);
  const tap = useRef({ debut: 0, x: 0, bouge: false, dernier: 0 }); // pour reconnaître un double-tap : deux touchers brefs, sans glisser, rapprochés dans le temps
  const refs = useRef({ largeur: 0, onGlisse, sel, vue });
  refs.current = { largeur, onGlisse, sel, vue };
  const distance = courbes.km ?? km;
  const petitMin = portionMin(distance);

  // Les courbes seconde par seconde (ou, sans flux point par point, celles par tranches)
  const fin = useMemo(() => {
    const brute = courbes.fin ?? finDepuisTranches(courbes);
    return sansRelief ? { ...brute, altitude: undefined } : brute;
  }, [courbes, sansRelief]);
  const f = fin.f;

  const series = useMemo(() => {
    const s: Serie[] = [];
    if (fin.vitesse) {
      if (rythme === 'allure') s.push({ cle: 'allure', titre: 'ALLURE', valeurs: fin.vitesse.map((v) => (parCentMetres ? Math.min(300, Math.max(30, 100 / v)) : Math.min(1200, Math.max(150, 1000 / v)))), couleur, texte: (v) => (parCentMetres ? formatAllure100m(v) : formatAllure(v)), inverse: true });
      else s.push({ cle: 'vitesse', titre: 'VITESSE', valeurs: fin.vitesse.map((v) => v * 3.6), couleur, texte: (v) => `${formatKm(v, 1)} km/h` });
    }
    if (fin.fc) s.push({ cle: 'fc', titre: 'CŒUR', valeurs: fin.fc, couleur: p.danger, texte: (v) => `${Math.round(v)} bpm` });
    if (fin.watts) s.push({ cle: 'watts', titre: 'PUISSANCE', valeurs: fin.watts, couleur: p.texteDoux, texte: (v) => `${Math.round(v)} W` });
    if (fin.cadence) s.push({ cle: 'cadence', titre: 'CADENCE', valeurs: fin.cadence, couleur: p.texteDoux, texte: (v) => `${Math.round(v)} ${rythme === 'vitesse' ? 'tr/min' : 'ppm'}` });
    // Sans autre courbe, l'altitude s'affiche seule ; sinon elle sert de fond (silhouette) à toutes les autres
    if (!s.length && fin.altitude) s.push({ cle: 'altitude', titre: 'ALTITUDE', valeurs: fin.altitude, couleur: p.texteDoux, texte: (v) => `${formatNombre(Math.round(v))} m` });
    return s;
  }, [fin, rythme, couleur, parCentMetres, p.danger, p.texteDoux]);

  // La partie affichée : les points de la vue (au moins deux)
  const [d0, d1] = vue;
  const [ia, ib] = useMemo(() => fenetre(f, d0, d1), [f, d0, d1]);
  const zoome = d0 > 0 || d1 < 1;

  // Moyenne, plus bas et plus haut de chaque courbe sur la vue (la moyenne de vitesse et d'allure ne compte pas les arrêts)
  const stats = useMemo(
    () =>
      series.map((s) => {
        let somme = 0;
        let nb = 0;
        let toutSomme = 0;
        let haut = -Infinity;
        let bas = Infinity;
        const enRoute = s.cle === 'vitesse' || s.cle === 'allure';
        for (let k = ia; k <= ib; k++) {
          const v = s.valeurs[k];
          toutSomme += v;
          if (v > haut) haut = v;
          if (v < bas) bas = v;
          if (enRoute && (fin.vitesse?.[k] ?? 1) < VITESSE_MOUVEMENT) continue;
          somme += v;
          nb++;
        }
        const moy = nb > 0 ? somme / nb : toutSomme / Math.max(1, ib - ia + 1);
        return { moy, haut, bas };
      }),
    [series, fin, ia, ib],
  );

  const hSerie = Math.min(HAUT_SERIE_MAX, Math.max(34, Math.floor((hauteur - HAUT_BARRE - HAUT_AXE) / Math.max(1, series.length)) - ENTETE));

  // La silhouette du relief : la même pour toutes les courbes (échelle propre à l'altitude), en segments droits
  const reliefChemin = useMemo(() => {
    const alt = fin.altitude;
    if (!alt || largeur <= 0 || !series.length || series[0].cle === 'altitude') return null;
    const l = largeur - 2 * MARGE;
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = ia; k <= ib; k++) {
      if (alt[k] < lo) lo = alt[k];
      if (alt[k] > hi) hi = alt[k];
    }
    const ecart = hi - lo || 1;
    const idx = indicesAdessiner(f, alt, ia, ib, Math.max(1, Math.floor(l)));
    const pts = idx.map((k) => [MARGE + Math.min(1, Math.max(0, (f[k] - d0) / (d1 - d0 || 1))) * l, hSerie - MARGE - ((alt[k] - lo) / ecart) * (hSerie - 2 * MARGE)] as const);
    if (!pts.length) return null;
    return `${cheminDroit(pts)} L${pts[pts.length - 1][0].toFixed(1)} ${hSerie} L${pts[0][0].toFixed(1)} ${hSerie} Z`;
  }, [fin, f, ia, ib, d0, d1, largeur, hSerie, series]);

  if (!series.length) return null;

  // Une portion minimale de 50 m : on ne descend jamais en dessous, quel que soit le zoom
  const bornerVue = (a: number, b: number): [number, number] => {
    let [x, y] = [Math.max(0, a), Math.min(1, b)];
    if (y - x < petitMin) {
      const centre = (x + y) / 2;
      x = Math.max(0, Math.min(1 - petitMin, centre - petitMin / 2));
      y = x + petitMin;
    }
    return [x, y];
  };
  const versFraction = (x: number) => Math.min(1, Math.max(0, (x - MARGE) / Math.max(1, refs.current.largeur - 2 * MARGE)));
  const traiter = (xs: number[]) => {
    refs.current.onGlisse?.(true);
    if (xs.length >= 2) {
      // Deux doigts : la portion entre eux (le curseur disparaît)
      geste.current = 'plage';
      setFraction(null);
      const a = versFraction(Math.min(xs[0], xs[1]));
      const b = versFraction(Math.max(xs[0], xs[1]));
      setSel(b - a < ECART_MIN ? [Math.max(0, Math.min(a, 1 - ECART_MIN)), Math.max(0, Math.min(a, 1 - ECART_MIN)) + ECART_MIN] : [a, b]);
    } else if (geste.current !== 'plage') {
      if (geste.current === null) tap.current = { ...tap.current, debut: Date.now(), x: xs[0], bouge: false };
      else if (Math.abs(xs[0] - tap.current.x) > 8) tap.current.bouge = true;
      // Un doigt (et pas un doigt resté après les deux) : le curseur
      geste.current = 'curseur';
      setFraction(versFraction(xs[0]));
    }
  };
  const fini = () => {
    // Tous les doigts sont levés : si on entourait une portion, la vue se recalcule dessus (les zooms se composent)
    const s = refs.current.sel;
    const t = tap.current;
    const bref = geste.current === 'curseur' && !t.bouge && Date.now() - t.debut < 250;
    if (bref) {
      // Un toucher bref : le deuxième, dans les 350 ms, ramène la sortie entière
      if (Date.now() - t.dernier < 350) {
        setVue([0, 1]);
        t.dernier = 0;
      } else t.dernier = Date.now();
    }
    if (geste.current === 'plage' && s) {
      const [v0, v1] = refs.current.vue;
      setVue(bornerVue(v0 + s[0] * (v1 - v0), v0 + s[1] * (v1 - v0)));
    }
    geste.current = null;
    setSel(null);
    setFraction(null);
    refs.current.onGlisse?.(false);
  };
  const xsDe = (touches: readonly { pageX: number }[]) => touches.map((t) => t.pageX - gauche.current);

  // Le point sous le doigt : sa position le long de la sortie, puis le point le plus proche
  const posCurseur = fraction == null ? null : d0 + fraction * (d1 - d0);
  const i = posCurseur == null ? null : indiceLePlusProche(f, posCurseur);
  const x = fraction == null ? null : MARGE + fraction * (largeur - 2 * MARGE);
  const xa = sel ? MARGE + sel[0] * (largeur - 2 * MARGE) : 0;
  const xb = sel ? MARGE + sel[1] * (largeur - 2 * MARGE) : 0;
  const hauteurBloc = series.length * (hSerie + ENTETE);

  // Les chiffres de la barre du haut : la portion qu'on entoure, sinon la vue affichée (positions le long de la sortie)
  const [fa, fb] = sel ? [d0 + sel[0] * (d1 - d0), d0 + sel[1] * (d1 - d0)] : [d0, d1];
  const kmPortion = distance != null ? distance * (fb - fa) : null;
  const iA = indiceLePlusProche(f, fa);
  const iB = indiceLePlusProche(f, fb);
  // Le laps de temps de la portion : le temps écoulé entre ses deux bouts quand la montre le donne, sinon la part de la durée totale
  const lapsS = fin.t ? Math.max(0, fin.t[iB] - fin.t[iA]) : dureeS ? dureeS * (fb - fa) : null;

  // Le relief de la portion : la pente moyenne (dénivelé net / distance) et le D+ (somme des montées, de 10 points en 10 points). Estimations : l'altitude de la montre bruite.
  const alt = fin.altitude;
  const relief2 = (() => {
    if (!alt || kmPortion == null || kmPortion <= 0) return null;
    let dPlus = 0;
    for (let k = iA; k + PAS_DENIVELE <= iB; k += PAS_DENIVELE) dPlus += Math.max(0, alt[k + PAS_DENIVELE] - alt[k]);
    return { pente: ((alt[iB] - alt[iA]) / (kmPortion * 1000)) * 100, dPlus };
  })();
  const textePente = (v: number) => (Math.abs(v) < 0.05 ? '0 %' : `${v > 0 ? '+' : '−'}${formatKm(Math.abs(v), 1)} %`);
  // Sous le doigt : l'altitude du point et la pente locale (sur environ 100 m autour, pour ne pas suivre le bruit du capteur)
  const pointRelief = (() => {
    if (i == null || posCurseur == null || !alt || distance == null || !(distance > 0)) return null;
    const demi = 50 / (distance * 1000);
    const a = indiceLePlusProche(f, Math.max(0, posCurseur - demi));
    const b = indiceLePlusProche(f, Math.min(1, posCurseur + demi));
    const metres = (f[b] - f[a]) * distance * 1000;
    if (b <= a || !(metres > 0)) return null;
    return { altitude: alt[i], pente: ((alt[b] - alt[a]) / metres) * 100 };
  })();

  // Les repères de l'axe : assez de décimales pour que deux repères voisins ne s'écrivent pas pareil quand on a beaucoup zoomé
  const portionKm = distance != null ? distance * (d1 - d0) : 0;
  const decimalesAxe = portionKm >= 20 ? 0 : portionKm >= 2 ? 1 : portionKm >= 0.2 ? 2 : 3;

  return (
    <View>
      <View style={[styles.barre, { height: HAUT_BARRE }]}>
        {zoome || sel ? (
          <>
            <View style={{ flexShrink: 1 }}>
              <Text style={[styles.valeur, { color: p.texte }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {[
                  kmPortion != null ? (kmPortion < 1 ? `${formatNombre(Math.round(kmPortion * 1000))} m` : `${formatKm(kmPortion, 2)} km`) : null,
                  lapsS != null ? formatDureePrecise(lapsS) : null,
                  relief2 ? `pente ${textePente(relief2.pente)}` : null,
                  relief2 ? `D+ ${formatNombre(Math.round(relief2.dPlus))} m` : null,
                ]
                  .filter(Boolean)
                  .join('  ·  ')}
              </Text>
            </View>
          </>
        ) : (
          <Text style={[typo.petit, { color: p.texteMuet }]} numberOfLines={1}>
            {i != null && distance != null ? [`km ${formatKm(distance * f[i], 1)}`, ...(pointRelief ? [`altitude ${formatNombre(Math.round(pointRelief.altitude))} m`, `pente ${textePente(pointRelief.pente)}`] : [])].join('  ·  ') : ' '}
          </Text>
        )}
      </View>
      <View
        ref={bloc}
        onLayout={(e: LayoutChangeEvent) => setLargeur(e.nativeEvent.layout.width)}
        // Le doigt se pose : le curseur apparaît tout de suite ; il suit le doigt (pageX). Un second doigt entoure une portion.
        onTouchStart={(e) => {
          const pageX = e.nativeEvent.touches.map((t) => t.pageX);
          bloc.current?.measureInWindow((x0) => {
            gauche.current = x0;
            traiter(pageX.map((v) => v - x0));
          });
        }}
        onTouchMove={(e) => traiter(xsDe(e.nativeEvent.touches))}
        onTouchEnd={(e) => {
          if (e.nativeEvent.touches.length === 0) fini();
        }}
        onTouchCancel={fini}
        accessible
        accessibilityLabel="Courbes de la sortie, un doigt pour lire les valeurs, deux doigts pour zoomer sur une portion"
        style={[styles.bloc, { backgroundColor: p.surface, height: hauteurBloc }]}
      >
        {series.map((s, k) => {
          const { moy, haut, bas } = stats[k];
          const debuts = s.cle === 'allure' && parCentMetres ? undefined : bandes?.[s.cle as 'fc' | 'watts' | 'allure']; // les zones d'allure sont au km : pas de fond coloré à l'allure au 100 m
          return (
            <View key={s.cle} style={[k > 0 && { borderTopColor: p.trait, borderTopWidth: StyleSheet.hairlineWidth }]}>
              <View style={[styles.entete, { height: ENTETE }]}>
                <Text style={[styles.valeur, { color: p.texte, flex: 1 }]} numberOfLines={1}>
                  {s.texte(moy)}
                </Text>
                <Text style={[typo.micro, { color: p.texteDoux, letterSpacing: 1.2 }]}>{s.titre}</Text>
                <Text style={[styles.valeur, { color: p.texte, flex: 1, textAlign: 'right' }]} numberOfLines={1}>
                  {i == null ? s.texte(s.inverse ? bas : haut) : s.texte(s.valeurs[i])}
                </Text>
              </View>
              {largeur > 0 && haut > bas ? (
                <TraceSerie
                  f={f}
                  valeurs={s.valeurs}
                  ia={ia}
                  ib={ib}
                  de={d0}
                  a={d1}
                  largeur={largeur}
                  hauteur={hSerie}
                  bas={bas}
                  haut={haut}
                  inverse={!!s.inverse}
                  trait={debuts?.length ? p.texte : s.couleur}
                  relief={s.cle === 'altitude' ? null : reliefChemin}
                  couleurRelief={p.trait}
                  zones={debuts}
                  couleurZones={couleur}
                />
              ) : (
                <View style={{ height: hSerie }} />
              )}
            </View>
          );
        })}
        {largeur > 0 && sel ? (
          // La portion entourée par les deux doigts : un voile avec deux bords
          <Svg pointerEvents="none" width={largeur} height="100%" style={StyleSheet.absoluteFill}>
            <Rect x={xa} y={0} width={Math.max(0, xb - xa)} height="100%" fill={couleur} opacity={0.16} />
            <Rect x={xa - 1.5} y={0} width={3} height="100%" fill={p.texte} />
            <Rect x={xb - 1.5} y={0} width={3} height="100%" fill={p.texte} />
          </Svg>
        ) : x != null ? (
          // Un seul trait pointillé sur toutes les courbes
          <Svg pointerEvents="none" width={largeur} height="100%" style={StyleSheet.absoluteFill}>
            <Line x1={x} y1={0} x2={x} y2="100%" stroke={p.texteDoux} strokeWidth={1.5} strokeDasharray="3 4" />
          </Svg>
        ) : null}
      </View>
      <View style={[styles.axe, { height: HAUT_AXE }]}>
        {distance != null && distance > 0
          ? [0, 1, 2, 3, 4].map((k) => {
              const km0 = distance * (d0 + ((d1 - d0) * k) / 4);
              return (
                <Text key={k} style={[typo.petit, { color: p.texteMuet, fontSize: 11 }]}>
                  {k === 0 && !zoome ? '0 km' : formatKm(km0, decimalesAxe)}
                </Text>
              );
            })
          : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espace.e3 },
  bloc: { borderRadius: rayon.base, overflow: 'hidden' },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: espace.e3, gap: espace.e2 },
  valeur: { fontFamily: police.texte600, fontSize: 14, fontVariant: ['tabular-nums'] },
  axe: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: MARGE },
});
