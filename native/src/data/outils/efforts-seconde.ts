import type { PointCourbe } from '../bilan/records.ts';

// Les meilleurs efforts d'UNE sortie, seconde par seconde : pour chaque durée (1 s, 2 s, 3 s… puis de 5 s en 5 s passé 1 h), la meilleure moyenne sur une fenêtre de cette durée.
// Même règles que `meilleureMoyenne` (efforts-sortie.ts) : le temps de mouvement (les pauses longues ne comptent pas), chaque point vaut jusqu'au suivant, une valeur manquante reprend la précédente.
// Ici le temps de mouvement est découpé en secondes entières, ce qui rend chaque durée un simple balayage (et non une recherche par point) : quelques millions d'opérations pour une sortie de 3 h.

export interface EffortsSeconde {
  /** Les durées en secondes, croissantes. */
  durees: number[];
  /** La meilleure moyenne sur chaque durée (même ordre). */
  valeurs: number[];
}

/** Jusqu'à cette durée, une durée par seconde ; au-delà, une toutes les `PAS_LONG` secondes (invisible sur l'axe logarithmique). */
export const JUSQUA_SECONDE = 3600;
export const PAS_LONG = 5;

export function effortsSeconde(valeurs: number[] | undefined, temps: number[] | undefined, dureeMin = 1): EffortsSeconde | null {
  if (!valeurs || !temps) return null;
  const n = valeurs.length;
  if (n < 3 || temps.length !== n) return null;
  const ecarts = temps.slice(1).map((t, i) => t - temps[i]).filter((e) => e > 0);
  if (!ecarts.length) return null;
  const mediane = [...ecarts].sort((a, b) => a - b)[Math.floor(ecarts.length / 2)];
  let precedente = valeurs.find((v) => Number.isFinite(v));
  if (precedente === undefined) return null;
  const v = valeurs.map((x) => (Number.isFinite(x) ? (precedente = x) : (precedente as number)));
  // Le temps de mouvement cumulé (tau) et l'intégrale cumulée de la valeur, à chaque point
  const tau: number[] = [0];
  const integrale: number[] = [0];
  for (let i = 0; i < n - 1; i++) {
    const dt = Math.min(Math.max(0, temps[i + 1] - temps[i]), mediane * 3);
    tau.push(tau[i] + dt);
    integrale.push(integrale[i] + v[i] * dt);
  }
  const total = tau[n - 1];
  const K = Math.floor(total + 1e-9);
  if (K < 2) return null;
  // L'intégrale à chaque seconde entière du temps de mouvement (balayage : le point courant avance avec le temps)
  const P = new Float64Array(K + 1);
  let j = 0;
  for (let k = 0; k <= K; k++) {
    while (j < n - 1 && tau[j + 1] <= k) j++;
    P[k] = integrale[j] + v[j] * (k - tau[j]);
  }
  // Pas de plancher lié à l'écart des points : sur un compteur qui n'enregistre que toutes les ~17 s, chaque valeur tient jusqu'au point suivant (comme pour les records de la base)
  const plancher = Math.max(1, Math.ceil(dureeMin));
  const durees: number[] = [];
  const meilleurs: number[] = [];
  for (let d = plancher; d <= K; d += d < JUSQUA_SECONDE ? 1 : PAS_LONG) {
    let m = -Infinity;
    for (let i = 0; i + d <= K; i++) {
      const s = P[i + d] - P[i];
      if (s > m) m = s;
    }
    if (m > 0) {
      durees.push(d);
      meilleurs.push(m / d);
    }
  }
  return durees.length >= 2 ? { durees, valeurs: meilleurs } : null;
}

/** L'effort à la durée la plus proche de `secondes` (indice dans `e`). */
export function indexSeconde(e: EffortsSeconde, secondes: number): number {
  const { durees } = e;
  let bas = 0;
  let haut = durees.length - 1;
  while (bas < haut) {
    const milieu = (bas + haut) >> 1;
    if (durees[milieu] < secondes) bas = milieu + 1;
    else haut = milieu;
  }
  if (bas > 0 && Math.abs(durees[bas - 1] - secondes) <= Math.abs(durees[bas] - secondes)) return bas - 1;
  return bas;
}

/**
 * Le record de tous les temps à une durée précise. La base ne le garde que sur une soixantaine de durées : entre deux durées connues, on le relie en ligne droite sur l'échelle logarithmique
 * (le même tracé que les pointillés), et le résultat est marqué `exact: false`. Null en dehors des durées connues.
 */
export function recordADuree(courbe: PointCourbe[], duree: number): { valeur: number; exact: boolean } | null {
  const pts = courbe.filter((p) => p.top.length).map((p) => ({ d: p.duree, v: p.top[0].valeur }));
  if (pts.length < 2 || duree < pts[0].d || duree > pts[pts.length - 1].d) return null;
  let i = 0;
  while (i < pts.length - 1 && pts[i + 1].d < duree) i++;
  const a = pts[i];
  const b = pts[Math.min(i + 1, pts.length - 1)];
  if (duree === a.d) return { valeur: a.v, exact: true };
  if (duree === b.d) return { valeur: b.v, exact: true };
  const f = (Math.log(duree) - Math.log(a.d)) / (Math.log(b.d) - Math.log(a.d));
  return { valeur: a.v + (b.v - a.v) * f, exact: false };
}

/** « 45 s », « 12 min 05 s », « 1 h 02 min » : une durée écrite à la seconde près (à la minute près passé une heure). */
export function texteDureeSeconde(secondes: number): string {
  const s = Math.round(secondes);
  if (s < 60) return `${s} s`;
  if (s < 3600) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return r ? `${m} min ${String(r).padStart(2, '0')} s` : `${m} min`;
  }
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}
