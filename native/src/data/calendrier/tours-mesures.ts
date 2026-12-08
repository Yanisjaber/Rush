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

/**
 * Une mesure par tour (même ordre que `tours`), null quand rien n'est connu.
 * La moyenne cœur et puissance est celle de Strava quand elle est connue (c'est elle qu'on retrouve sur Strava et Garmin) ; sinon elle est calculée sur les courbes.
 * Le mini et le maxi viennent des points du tour : ses positions exactes dans les courbes (`start_index`, `end_index`), ou à défaut sa fenêtre de temps (les tours se suivent, le premier commence à 0).
 */
export function mesuresParTour(tours: Tour[], brut: FluxBruts | undefined, cle: CleMesureTour): (MesureTour | null)[] {
  const temps = brut?.temps;
  const valeurs = brut?.[cle];
  const valide = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && (cle === 'watts' ? v >= 0 : v > 0);
  let debut = 0;
  return tours.map((t) => {
    const duree = t.elapsed_time > 0 ? t.elapsed_time : t.moving_time;
    const fin = debut + (duree > 0 ? duree : 0);
    const d = debut;
    debut = fin;
    const strava = cle === 'watts' ? t.average_watts : cle === 'fc' ? t.average_heartrate : null;
    let somme = 0;
    let n = 0;
    let min = Infinity;
    let max = -Infinity;
    const prendre = (v: unknown) => {
      if (!valide(v)) return;
      somme += v;
      n++;
      if (v < min) min = v;
      if (v > max) max = v;
    };
    if (valeurs && valeurs.length) {
      const nbPoints = Number(t.end_index) - Number(t.start_index) + 1;
      // Les positions de Strava ne servent que si elles couvrent bien la durée du tour (un point par seconde) ; sinon on retombe sur la fenêtre de temps
      const avecIndices = Number.isInteger(t.start_index) && Number.isInteger(t.end_index) && nbPoints >= 2 && Number(t.start_index) < valeurs.length && (duree <= 0 || (nbPoints >= duree * 0.5 && nbPoints <= duree * 1.5 + 2));
      if (avecIndices) {
        for (let i = Number(t.start_index); i <= Math.min(Number(t.end_index), valeurs.length - 1); i++) prendre(valeurs[i]);
      } else if (temps && temps.length) {
        for (let i = 0; i < temps.length && i < valeurs.length; i++) {
          if (temps[i] < d) continue;
          if (temps[i] >= fin) break;
          prendre(valeurs[i]);
        }
      }
    }
    if (strava != null && strava > 0) {
      // Le maxi de Strava pour le cœur est plus fiable que le nôtre ; la puissance n'a pas de maxi par tour chez Strava
      const maxStrava = cle === 'fc' && t.max_heartrate ? t.max_heartrate : null;
      return { moy: strava, min: n > 0 ? Math.min(min, strava) : strava, max: maxStrava ?? (n > 0 ? Math.max(max, strava) : strava) };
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
