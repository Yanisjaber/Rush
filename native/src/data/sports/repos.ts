// Le temps de repos d'une série = les secondes attendues AVANT elle (la 1re série d'un exercice n'en a pas).
// Rien n'est inventé : on n'affiche que les repos réellement enregistrés (`rest_s`), jamais une estimation.
import type { SerieForce } from '../types.ts';

/** « 45 s », « 1:30 », « 2 min » : la durée comme on la lit sur un chrono ; null si pas de repos enregistré. */
export function texteRepos(secondes: number | null | undefined): string | null {
  if (secondes == null || !Number.isFinite(secondes) || secondes < 0) return null;
  const s = Math.round(secondes);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  const reste = s % 60;
  return reste === 0 ? `${m} min` : `${m}:${String(reste).padStart(2, '0')}`;
}

/** La version parlée, pour le lecteur d'écran : « 1 minute 30 ». */
export function reposParle(secondes: number): string {
  const s = Math.round(secondes);
  if (s < 60) return `${s} seconde${s > 1 ? 's' : ''}`;
  const m = Math.floor(s / 60);
  const reste = s % 60;
  return `${m} minute${m > 1 ? 's' : ''}${reste ? ` ${reste}` : ''}`;
}

/** Le repos moyen des séries qui en ont un (en secondes), ou null si aucune n'en a. */
export function reposMoyen(series: Pick<SerieForce, 'rest_s'>[]): number | null {
  const valeurs = series.map((s) => s.rest_s).filter((v): v is number => v != null && Number.isFinite(v) && v >= 0);
  if (!valeurs.length) return null;
  return Math.round(valeurs.reduce((a, b) => a + b, 0) / valeurs.length);
}

/** Le chrono d'un repos qui court : « 0:45 », « 1:23 ». */
export function chronoRepos(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
