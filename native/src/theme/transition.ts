import { useSyncExternalStore } from 'react';
import { clair, melange, sombre, type Palette } from './couleurs';

// Le fondu du changement de thème : pendant ~0,4 s, la palette n'est ni la claire ni la sombre mais un mélange des deux,
// qui glisse de l'une à l'autre. Chaque composant qui lit usePalette() se redessine avec sa couleur intermédiaire : tout se fond, rien n'est posé par-dessus.
// `progres` : part de « clair » dans le mélange (0 = sombre, 1 = clair) ; null = pas de fondu en cours.
let progres: number | null = null;
const ecouteurs = new Set<() => void>();
let image: ReturnType<typeof requestAnimationFrame> | null = null;

function poser(p: number | null) {
  progres = p;
  ecouteurs.forEach((e) => e());
}

/** `visible` : faux pour un écran caché (onglet d'à côté, écran sous celui qui est ouvert) : il ne se redessine pas pendant le fondu, le système le met à jour à la fin. */
export function useProgresFondu(visible: () => boolean = () => true): number | null {
  return useSyncExternalStore(
    (e) => {
      ecouteurs.add(e);
      return () => void ecouteurs.delete(e);
    },
    () => (visible() ? progres : null),
  );
}

/** Vrai tant qu'un fondu est en cours (le thème du système n'a alors pas encore basculé). */
export const fonduEnCours = () => progres !== null;

/** Fige la palette sur `k` (0 = sombre, 1 = clair) le temps de décider vers où glisser : l'écran ne bouge pas. */
export const figer = (k: number) => poser(k);
/** Fin d'un gel sans fondu : la palette redevient celle du système. */
export const degeler = () => poser(null);

const DUREE = 1000; // assez long pour que l'œil voie un vrai fondu
const PAS_MIN = 33; // au plus ~30 redessins par seconde : assez fluide pour un fondu, sans noyer l'app
const doux = (t: number) => t * t * (3 - 2 * t); // départ et arrivée en douceur

/** Fait glisser la palette de `depart` vers `cible` (0 = sombre, 1 = clair). Un second appel en cours de route repart de là où on en est. */
export function fondreVers(cible: number, depart: number, aLaFin?: () => void): void {
  if (image !== null) cancelAnimationFrame(image);
  const de = progres ?? depart;
  const debut = Date.now();
  let dernier = 0;
  const pas = () => {
    const t = Math.min(1, (Date.now() - debut) / DUREE);
    if (t >= 1) {
      image = null;
      aLaFin?.(); // le système (et tout ce qui lit le thème du téléphone) bascule ici, au moment où la palette devient exacte : un seul changement, sans à-coup
      poser(null); // fini : la palette redevient exactement la claire ou la sombre
      return;
    }
    if (Date.now() - dernier >= PAS_MIN) {
      dernier = Date.now();
      poser(de + (cible - de) * doux(t));
    }
    image = requestAnimationFrame(pas);
  };
  image = requestAnimationFrame(pas);
}

let memo: { cle: number; palette: Palette } | null = null;
/** La palette mélangée : k = part de « clair ». */
export function paletteMelangee(k: number): Palette {
  const cle = Math.round(k * 100);
  if (memo?.cle === cle) return memo.palette;
  const palette = { ...sombre };
  for (const nom of Object.keys(sombre) as (keyof Palette)[]) palette[nom] = melange(clair[nom], sombre[nom], cle);
  memo = { cle, palette };
  return palette;
}

/** Sert aux calculs qui dépendent de « sombre ou clair » : 0 = sombre, 1 = clair, intermédiaire pendant le fondu. */
export function partDeClair(p: Palette): number {
  const r = parseInt(p.fond.slice(1, 3), 16);
  const [rs, rc] = [parseInt(sombre.fond.slice(1, 3), 16), parseInt(clair.fond.slice(1, 3), 16)];
  return Math.min(1, Math.max(0, (r - rs) / (rc - rs)));
}
