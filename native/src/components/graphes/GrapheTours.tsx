import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { G, Path, Rect, Text as TexteSvg } from 'react-native-svg';
import { indiceZone } from '@/data/calendrier/tours-mesures';
import type { Tour } from '@/data/types';
import { avecAlpha, espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les tours en barres, comme sur Strava : chaque barre est d'autant plus LARGE que le tour dure longtemps et d'autant plus HAUTE que la donnée choisie est forte
// (allure ou vitesse, cœur, puissance). Le relief de la sortie est dessiné derrière, en silhouette. Les tours sans valeur sont ignorés ; moins de deux tours : pas de graphique.
// Aucun chiffre sur les barres ni sous elles, sauf une échelle en km sous le graphe (elle suit le zoom). La donnée tracée est choisie par le parent (`valeurs`, une par tour). Toucher une barre la sélectionne : elle prend la couleur du sport, les autres pâlissent,
// et `panneau` (le détail du tour choisi) s'affiche sous le graphe.
// Zoom (maquette 3 du 8 déc. 2026) : « − » en haut à gauche, « + » en haut à droite (×1, ×2, ×4, ×8, ×16, centré sur le tour touché s'il y en a un). Zoomé, un mini-plan sous le graphe
// montre toute la sortie avec la fenêtre en couleur ; on le fait glisser pour se déplacer (le balayage des pages est suspendu pendant ce glissement : `onGlisse`).
interface Props {
  tours: Tour[];
  sport: string;
  couleur: string;
  /** L'altitude de la sortie (une valeur par tranche de distance égale), pour le relief en fond. */
  altitude?: number[] | null;
  /** La valeur de la donnée choisie pour chaque tour (même ordre que `tours`), null si elle manque. Plus haut = barre plus haute. */
  valeurs: (number | null)[];
  /** Comment écrire une valeur sur la barre (« 168 », « 5'04" »…). */
  format: (v: number) => string;
  /** Le numéro (dans `tours`) du tour touché, ou null. */
  selection: number | null;
  onSelect: (i: number | null) => void;
  /** Sous le graphe : le détail du tour touché, ou une invite. */
  panneau?: ReactNode;
  /** Ce que lit un lecteur d'écran pour la donnée tracée (« Allure », « Cœur »…). */
  nomDonnee: string;
  /** Les seuils de début des zones 2, 3, 4… dans l'unité de la donnée tracée : chaque barre prend alors une teinte de la couleur du sport, de plus en plus soutenue avec la zone. Sans seuils : une seule teinte. */
  zones?: number[] | null;
  /** Le doigt glisse sur le mini-plan : la page ne doit pas défiler. */
  onGlisse?: (actif: boolean) => void;
}

const HAUT = 120;
const HAUT_LABEL = 16;
const BAS = 18;
const ECART = 2; // l'espace entre deux barres
const ZOOMS = [1, 2, 4, 8, 16];
const HAUT_PLAN = 22;

const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function GrapheTours({ tours, couleur, altitude, valeurs, format, selection, onSelect, panneau, nomDonnee, onGlisse, zones }: Props) {
  const p = usePalette();
  const [largeur, setLargeur] = useState(0);
  const [niveau, setNiveau] = useState(0); // l'indice dans ZOOMS
  const [debut, setDebut] = useState(0); // le début de la fenêtre, en fraction du temps total (0 à 1)
  const largeurPlan = useRef(0);
  const [largeurPlanEtat, setLargeurPlanEtat] = useState(0);
  const points = tours
    .map((t, i) => {
      const temps = t.moving_time > 0 ? t.moving_time : t.elapsed_time;
      return { i, numero: Number.isFinite(t.index) && t.index > 0 ? t.index : i + 1, valeur: valeurs[i] ?? 0, distance: t.distance, temps };
    })
    .filter((t) => t.valeur > 0 && t.temps > 0);

  const tempsTotal = points.reduce((a, t) => a + t.temps, 0);
  const zoom = ZOOMS[niveau];
  const taille = 1 / zoom; // la largeur de la fenêtre, en fraction du temps total
  const fenDebut = borne(debut, 0, 1 - taille);
  // Le plan se glisse du doigt : le gestionnaire lit toujours la taille de fenêtre courante
  const tailleRef = useRef(taille);
  tailleRef.current = taille;
  const plan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        onGlisse?.(true);
        if (largeurPlan.current > 0) setDebut(borne(e.nativeEvent.locationX / largeurPlan.current - tailleRef.current / 2, 0, 1 - tailleRef.current));
      },
      onPanResponderMove: (e) => {
        if (largeurPlan.current > 0) setDebut(borne(e.nativeEvent.locationX / largeurPlan.current - tailleRef.current / 2, 0, 1 - tailleRef.current));
      },
      onPanResponderRelease: () => onGlisse?.(false),
      onPanResponderTerminate: () => onGlisse?.(false),
    }),
  ).current;

  // Un tour choisi dans la liste : si le graphe ne le montre pas, la fenêtre glisse pour le centrer (un tour touché sur le graphe est déjà visible : rien ne bouge)
  useEffect(() => {
    if (selection == null || tempsTotal <= 0) return;
    let c = 0;
    for (const t of points) {
      if (t.i === selection) {
        const milieu = (c + t.temps / 2) / tempsTotal;
        if (milieu < fenDebut || milieu > fenDebut + taille) setDebut(borne(milieu - taille / 2, 0, 1 - taille));
        return;
      }
      c += t.temps;
    }
  }, [selection]); // eslint-disable-line react-hooks/exhaustive-deps

  if (points.length < 2) return null;

  const texteRythme = format;
  const vitesses = points.map((t) => t.valeur);
  const meilleur = Math.max(...vitesses);
  const base = Math.min(...vitesses) * 0.9; // l'axe ne part pas de zéro : sinon tous les tours se ressemblent
  const iMeilleur = vitesses.indexOf(meilleur);
  const distanceTotale = points.reduce((a, t) => a + t.distance, 0);
  const zone = Math.max(0, largeur - 2 * espace.e3); // la largeur du dessin : les barres s'y partagent la fenêtre de temps visible
  const debutS = fenDebut * tempsTotal;
  const dureeS = taille * tempsTotal;

  // Le début (en pixels) et la largeur de chaque barre : proportionnels à la durée du tour, dans la fenêtre visible ; les tours hors fenêtre disparaissent, ceux coupés sont rognés
  let cumul = 0;
  const barres = points.flatMap((t) => {
    const a = cumul;
    cumul += t.temps;
    const b = a + t.temps;
    if (b <= debutS || a >= debutS + dureeS) return [];
    const x0 = espace.e3 + (Math.max(a, debutS) - debutS) / dureeS * zone;
    const x1 = espace.e3 + (Math.min(b, debutS + dureeS) - debutS) / dureeS * zone;
    return [{ ...t, x0, w: Math.max(2, x1 - x0 - ECART) }];
  });

  // Le relief en fond : l'altitude est donnée par distance, les barres sont placées par temps. Pour chaque pixel on cherche le tour, puis la distance parcourue à cet endroit du tour.
  const relief = (() => {
    if (!altitude || altitude.length < 2 || zone <= 0 || distanceTotale <= 0 || points.some((t) => !(t.distance > 0))) return null;
    const bas = Math.min(...altitude);
    const haut = Math.max(...altitude);
    if (haut <= bas) return null;
    const hRelief = (HAUT - HAUT_LABEL) * 0.6;
    const debutsDistance: number[] = [];
    let d = 0;
    for (const t of points) {
      debutsDistance.push(d);
      d += t.distance;
    }
    const pts: string[] = [];
    const pasPx = 3;
    for (let px = 0; px <= zone; px += pasPx) {
      const tFrac = debutS + (px / zone) * dureeS;
      let k = 0;
      let t0 = 0;
      for (let j = 0; j < points.length; j++) {
        if (t0 + points[j].temps >= tFrac || j === points.length - 1) {
          k = j;
          break;
        }
        t0 += points[j].temps;
      }
      const f = Math.min(1, Math.max(0, (tFrac - t0) / points[k].temps));
      const fracDistance = (debutsDistance[k] + f * points[k].distance) / distanceTotale;
      const idx = fracDistance * (altitude.length - 1);
      const i0 = Math.min(altitude.length - 2, Math.floor(idx));
      const alt = altitude[i0] + (altitude[i0 + 1] - altitude[i0]) * (idx - i0);
      const y = HAUT - 4 - ((alt - bas) / (haut - bas)) * hRelief;
      pts.push(`${(espace.e3 + px).toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M${espace.e3} ${HAUT} L${pts.join(' L')} L${espace.e3 + zone} ${HAUT} Z`;
  })();

  // L'échelle sous le graphe : des repères en km (les barres sont placées par temps, la distance se retrouve en suivant les tours un à un, comme pour le relief)
  const graduations = (() => {
    if (zone <= 0 || distanceTotale <= 0 || points.some((t) => !(t.distance > 0))) return [];
    const kmA = (tS: number): number => {
      let t0 = 0;
      let d0 = 0;
      for (const t of points) {
        if (t0 + t.temps >= tS) return (d0 + ((tS - t0) / t.temps) * t.distance) / 1000;
        t0 += t.temps;
        d0 += t.distance;
      }
      return distanceTotale / 1000;
    };
    const tempsA = (km: number): number => {
      let t0 = 0;
      let d0 = 0;
      for (const t of points) {
        if (d0 + t.distance >= km * 1000) return t0 + ((km * 1000 - d0) / t.distance) * t.temps;
        t0 += t.temps;
        d0 += t.distance;
      }
      return tempsTotal;
    };
    const kmDebut = kmA(debutS);
    const kmFin = kmA(debutS + dureeS);
    const pas = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find((x) => (kmFin - kmDebut) / x <= 5) ?? 100;
    const ecrire = (v: number) => (pas >= 1 ? String(Math.round(v)) : v.toFixed(1).replace('.', ','));
    const reperes: { x: number; texte: string }[] = [];
    for (let k = Math.ceil(kmDebut / pas - 1e-9) * pas; k <= kmFin + 1e-9; k += pas) {
      const x = espace.e3 + ((tempsA(k) - debutS) / dureeS) * zone;
      if (x >= espace.e3 - 1 && x <= espace.e3 + zone + 1) reperes.push({ x, texte: ecrire(k) });
    }
    return reperes.map((r, i) => ({ ...r, texte: i === 0 ? `${r.texte} km` : r.texte }));
  })();

  // La teinte d'une barre : avec des zones, la couleur du sport de plus en plus soutenue de la zone 1 à la dernière (comme la légende des zones). Toucher un tour ne change AUCUNE couleur :
  // il est signalé par une barre posée sous lui.
  const teinte = (valeur: number, plein: boolean): string => {
    if (zones && zones.length) {
      // Jamais tout à fait opaque (88 % au plus) : on voit le profil du relief à travers la barre la plus soutenue
      const a = Math.min(0.88, 0.25 + (indiceZone(valeur, zones) * 0.75) / zones.length);
      return couleur + Math.round(a * 255).toString(16).padStart(2, '0');
    }
    return plein ? couleur + 'E0' : couleur + '99';
  };

  // Un toucher : la barre sous le doigt (ou la plus proche, les tours courts sont très fins). Retoucher la barre choisie la désélectionne.
  const toucher = (e: GestureResponderEvent) => {
    if (!barres.length) return;
    const x = e.nativeEvent.locationX;
    let choix = barres[0];
    let ecart = Infinity;
    for (const b of barres) {
      const d = x >= b.x0 && x <= b.x0 + b.w ? 0 : Math.min(Math.abs(x - b.x0), Math.abs(x - (b.x0 + b.w)));
      if (d < ecart) {
        ecart = d;
        choix = b;
      }
    }
    onSelect(choix.i === selection ? null : choix.i);
  };

  // Zoomer ou dézoomer : on garde au centre le tour touché (s'il est dans les barres), sinon le milieu de la fenêtre actuelle
  const changerZoom = (delta: number) => {
    const n = borne(niveau + delta, 0, ZOOMS.length - 1);
    if (n === niveau) return;
    let centre = fenDebut + taille / 2;
    if (selection != null) {
      let c = 0;
      for (const t of points) {
        if (t.i === selection) {
          centre = (c + t.temps / 2) / tempsTotal;
          break;
        }
        c += t.temps;
      }
    }
    const nouvelle = 1 / ZOOMS[n];
    setNiveau(n);
    setDebut(borne(centre - nouvelle / 2, 0, 1 - nouvelle));
  };

  const bouton = (symbole: string, delta: number, actif: boolean, libelle: string) => (
    <Pressable
      onPress={() => changerZoom(delta)}
      disabled={!actif}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      style={({ pressed }) => [styles.bouton, { backgroundColor: p.surface2, borderColor: p.traitFort, opacity: actif ? (pressed ? 0.7 : 1) : 0.35 }]}
    >
      <Text style={{ color: p.texte, fontFamily: police.titre700, fontSize: 22, lineHeight: 26 }}>{symbole}</Text>
    </Pressable>
  );

  // Le mini-plan : toute la sortie en cellules (largeur = durée), la fenêtre visible entourée de la couleur du sport
  const planCellules = (() => {
    if (largeurPlanEtat <= 0) return null;
    let c = 0;
    return points.map((t) => {
      const x = (c / tempsTotal) * largeurPlanEtat;
      c += t.temps;
      const w = Math.max(1, (t.temps / tempsTotal) * largeurPlanEtat - 1);
      const dans = c > debutS && c - t.temps < debutS + dureeS;
      return <View key={t.i} style={{ position: 'absolute', left: x, width: w, bottom: 0, height: 4 + ((t.valeur - base) / (meilleur - base || 1)) * (HAUT_PLAN - 6), backgroundColor: dans ? couleur : p.traitFort, borderRadius: 1 }} />;
    });
  })();

  return (
    <View onLayout={(e: LayoutChangeEvent) => setLargeur(e.nativeEvent.layout.width)} style={[styles.carte, { backgroundColor: p.surface }]}>
      <View style={styles.entete}>
        {bouton('−', -1, niveau > 0, 'Dézoomer')}
        <Text accessibilityLiveRegion="polite" style={[typo.petit, { color: p.texteDoux, fontFamily: police.texte600 }]}>{zoom > 1 ? `×${zoom}` : ''}</Text>
        {bouton('+', 1, niveau < ZOOMS.length - 1, 'Zoomer')}
      </View>
      {largeur > 0 ? (
        <Pressable
          onPress={toucher}
          accessibilityRole="adjustable"
          accessibilityLabel={`${nomDonnee} de chaque tour, largeur proportionnelle au temps. Le plus haut : tour ${points[iMeilleur].numero}, ${texteRythme(meilleur)}. Touche un tour pour le détail.`}
        >
          <Svg width={largeur} height={HAUT + BAS}>
            {relief ? <Path d={relief} fill={p.trait} opacity={0.9} /> : null}
            {barres.map((t, i) => {
              const h = Math.max(4, ((HAUT - HAUT_LABEL) * (t.valeur - base)) / (meilleur - base || 1));
              const choisi = t.i === selection;
              const plein = t.i === points[iMeilleur].i;
              return (
                <G key={`${t.numero}-${i}`}>
                  <Rect x={t.x0} y={HAUT - h} width={t.w} height={h} rx={3} fill={teinte(t.valeur, plein)} />
                  {choisi ? <Rect x={t.x0 - 1} y={HAUT + 1} width={Math.max(t.w + 2, 5)} height={3} rx={1.5} fill={p.texte} /> : null}
                </G>
              );
            })}
            {graduations.map((g, i) => (
              <TexteSvg key={i} x={g.x} y={HAUT + 13} textAnchor={g.x < espace.e3 + 14 ? 'start' : g.x > espace.e3 + zone - 24 ? 'end' : 'middle'} fontSize={10} fontFamily={police.texte400} fill={p.texteMuet}>
                {g.texte}
              </TexteSvg>
            ))}
          </Svg>
        </Pressable>
      ) : (
        <View style={{ height: HAUT + BAS }} />
      )}
      {zoom > 1 ? (
        <View
          {...plan.panHandlers}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Déplacer la zone zoomée"
          onLayout={(e: LayoutChangeEvent) => {
            largeurPlan.current = e.nativeEvent.layout.width;
            setLargeurPlanEtat(e.nativeEvent.layout.width);
          }}
          style={[styles.plan, { borderColor: p.texte, marginHorizontal: espace.e3 }]}
        >
          {planCellules}
          {largeurPlanEtat > 0 ? <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: fenDebut * largeurPlanEtat, width: taille * largeurPlanEtat, backgroundColor: avecAlpha(couleur, 0.18), borderColor: couleur, borderWidth: 2, borderRadius: 4 }} /> : null}
        </View>
      ) : null}
      {panneau}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.base, paddingVertical: espace.e3, gap: espace.e2 },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espace.e3 },
  bouton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  plan: { height: HAUT_PLAN + 8, borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
});
