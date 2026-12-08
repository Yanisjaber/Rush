import type { FluxBruts } from '@/data/outils/courbes-sortie';
import type { Tour } from '@/data/types';

// La moyenne (et le mini / maxi) d'une donnée de la montre sur chaque tour : cœur, puissance, vitesse. Les tours n'ont que leur durée et leur distance ;
// on retrouve la donnée en prenant les points des courbes qui tombent dans la fenêtre de temps du tour (les tours se suivent, le premier commence à 0).
export type CleMesureTour = 'fc' | 'watts' | 'vitesse';

export interface MesureTour {
  moy: number;
  min: number;
  max: number;
}

/** Une mesure par tour (même ordre que `tours`), null quand la courbe n'a aucun point valide dans le tour. */
export function mesuresParTour(tours: Tour[], brut: FluxBruts | undefined, cle: CleMesureTour): (MesureTour | null)[] {
  const temps = brut?.temps;
  const valeurs = brut?.[cle];
  if (!temps || !valeurs || temps.length === 0) return tours.map(() => null);
  const valide = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && (cle === 'watts' ? v >= 0 : v > 0);
  let debut = 0;
  return tours.map((t) => {
    const duree = t.elapsed_time > 0 ? t.elapsed_time : t.moving_time;
    const fin = debut + (duree > 0 ? duree : 0);
    const d = debut;
    debut = fin;
    let somme = 0;
    let n = 0;
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < temps.length && i < valeurs.length; i++) {
      if (temps[i] < d) continue;
      if (temps[i] >= fin) break;
      const v = valeurs[i];
      if (!valide(v)) continue;
      somme += v;
      n++;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    return n > 0 ? { moy: somme / n, min, max } : null;
  });
}

/** La zone d'une valeur (0 = zone 1), d'après les seuils de début des zones 2, 3, 4… rangés du plus petit au plus grand. */
export function indiceZone(valeur: number, seuils: number[]): number {
  let z = 0;
  for (const s of seuils) if (valeur >= s) z++;
  return z;
}
