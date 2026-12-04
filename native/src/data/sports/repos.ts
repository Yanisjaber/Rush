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

// Le sélecteur de repos (deux roues) : minutes de 0 à 10, secondes de 5 en 5.
export const MINUTES_REPOS = Array.from({ length: 11 }, (_, i) => String(i));
export const SECONDES_REPOS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
/** Repos proposé quand la série n'en a pas encore. */
export const REPOS_PAR_DEFAUT_S = 90;

/** Les positions des deux roues pour un repos en secondes : arrondi aux 5 s les plus proches, plafonné à 10:55. */
export function positionsRoues(secondes: number | null | undefined): { minutes: number; secondes: number } {
  const total = secondes != null && Number.isFinite(secondes) && secondes >= 0 ? secondes : REPOS_PAR_DEFAUT_S;
  const pas = Math.min(Math.round(total / 5), 10 * 12 + 11); // nombre de pas de 5 s, 131 au plus = 10:55
  return { minutes: Math.floor(pas / 12), secondes: pas % 12 };
}

/** Le repos en secondes pour des positions de roues. */
export function secondesDepuisRoues(minutes: number, secondes: number): number {
  return Math.max(0, Math.min(10, minutes)) * 60 + Math.max(0, Math.min(11, secondes)) * 5;
}
