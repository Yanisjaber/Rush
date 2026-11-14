// Ce qu'on sait d'une compétition à la création : types d'épreuve, temps cible, allure ou vitesse moyenne. Fonctions pures, sans écran ni réseau.
import { formatAllure, formatAllure100m, formatKm } from '../outils/format.ts';

/** Types d'épreuve proposés en cyclisme (pour les autres sports, le type se tape librement : « Route », « Trail »…). */
export const TYPES_EPREUVE_VELO = ['Circuit', 'Course en ligne', 'Contre la montre'];

/**
 * Un temps cible écrit à la main → des minutes. Accepte « 3h45 », « 3h », « 3:45 » (heures:minutes), « 45 » (minutes) et « 45 min ».
 * Vide → { ok: true, minutes: null }. Illisible ou hors de 1 min à 72 h → { ok: false }.
 */
export function lireTempsCible(texte: string): { ok: true; minutes: number | null } | { ok: false } {
  const t = String(texte ?? '').trim().toLowerCase().replace(/\s+/g, '');
  if (!t) return { ok: true, minutes: null };
  let m: RegExpExecArray | null;
  let minutes: number;
  if ((m = /^(\d{1,2})h(\d{1,2})?(?:min|m)?$/.exec(t))) minutes = Number(m[1]) * 60 + Number(m[2] ?? 0);
  else if ((m = /^(\d{1,2}):([0-5]\d)$/.exec(t))) minutes = Number(m[1]) * 60 + Number(m[2]);
  else if ((m = /^(\d{1,4})(?:min|m)?$/.exec(t))) minutes = Number(m[1]);
  else return { ok: false };
  return minutes >= 1 && minutes <= 72 * 60 ? { ok: true, minutes } : { ok: false };
}

/** Des minutes → « 3h45 », « 3h », « 45 min ». */
export function texteTempsCible(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`;
}

/** L'allure (course), la vitesse (vélo et autres) ou l'allure aux 100 m (natation) que le temps cible et la distance donnent ; null si l'un des deux manque. */
export function allureMoyenne(type: string, km: number | null, minutes: number | null): { libelle: string; valeur: string } | null {
  if (km == null || minutes == null || !(km > 0) || !(minutes > 0)) return null;
  if (type === 'Run') return { libelle: 'Allure moy.', valeur: formatAllure((minutes * 60) / km) };
  if (type === 'Swim') return { libelle: 'Allure moy.', valeur: `${formatAllure100m((minutes * 60) / (km * 10))}` };
  return { libelle: 'Vitesse moy.', valeur: `${formatKm(km / (minutes / 60))} km/h` };
}

/** L'avancement de la préparation d'une compétition, de 0 à 1 : la préparation est comptée sur les 12 semaines avant le jour J (au-delà, 0 ; le jour J, 1). `jours` = jours restants. */
export function avancementPreparation(jours: number, semaines = 12): number {
  const total = semaines * 7;
  if (!Number.isFinite(jours)) return 0;
  return Math.min(1, Math.max(0, (total - jours) / total));
}
