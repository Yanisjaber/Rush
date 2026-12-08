// Les étapes d'une compétition de triathlon ou de duathlon : nage, T1, vélo, T2, course (ou course, T1, vélo, T2, course). Chacune a une distance et un temps cible facultatifs.
// Stockées dans la colonne `stages` (jsonb) de activity_planned : [{ disc, km, min }]. Fonctions pures, sans écran ni réseau.
import { allureMoyenne } from './competition.ts';

export type Discipline = 'swim' | 't1' | 'bike' | 't2' | 'run';

/** Une étape dans le formulaire : textes saisis (distance en mètres pour la nage, en km sinon ; temps en heures et minutes). */
export interface EtapeForm {
  disc: Discipline;
  distance: string;
  heures: string;
  minutes: string;
}

/** Une étape telle qu'enregistrée en base. */
export interface EtapeEnregistree {
  disc: Discipline;
  km: number | null;
  min: number | null;
}

const DISCIPLINES: Discipline[] = ['swim', 't1', 'bike', 't2', 'run'];
export const SPORTS_A_ETAPES = ['Triathlon', 'Duathlon'];
export const avecEtapes = (type: string): boolean => SPORTS_A_ETAPES.includes(type);
export const estTransition = (d: Discipline): boolean => d === 't1' || d === 't2';

/** Le sport (type brut) d'une discipline, pour sa couleur et son allure ; null pour une transition. */
export function sportDeDiscipline(d: Discipline): 'Swim' | 'Ride' | 'Run' | null {
  return d === 'swim' ? 'Swim' : d === 'bike' ? 'Ride' : d === 'run' ? 'Run' : null;
}

export const NOM_DISCIPLINE: Record<Discipline, string> = { swim: 'Nage', t1: 'Transition T1', bike: 'Vélo', t2: 'Transition T2', run: 'Course' };

/** Les cinq étapes vides d'un triathlon (nage d'abord) ou d'un duathlon (course d'abord). */
export function etapesVides(type: string): EtapeForm[] {
  const ordre: Discipline[] = type === 'Duathlon' ? ['run', 't1', 'bike', 't2', 'run'] : DISCIPLINES;
  return ordre.map((disc) => ({ disc, distance: '', heures: '', minutes: '' }));
}

const MAX_KM = { swim: 20, bike: 1000, run: 500 } as const;

const nombre = (t: string): number | null => {
  const s = String(t ?? '').trim().replace(',', '.');
  if (!s) return null;
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};

/** Le temps saisi d'une étape en minutes (null si vide), ou NaN si illisible. */
function minutesDe(e: Pick<EtapeForm, 'heures' | 'minutes'>): number | null {
  const h = String(e.heures ?? '').trim();
  const m = String(e.minutes ?? '').trim();
  if (!h && !m) return null;
  if (!/^\d{0,2}$/.test(h) || !/^\d{0,2}$/.test(m)) return NaN;
  const total = Number(h || 0) * 60 + Number(m || 0);
  return total > 0 ? total : null;
}

export type ResultatEtapes = { ok: true; stages: EtapeEnregistree[] | null; km: number | null; minutes: number | null } | { ok: false; erreur: string };

/**
 * Vérifie les étapes saisies. `stages` est null quand rien n'est rempli (la compétition n'a alors pas d'étapes). `km` = la somme des distances remplies ;
 * `minutes` = la somme des temps, seulement quand chaque étape en a un (un total partiel serait un faux temps cible).
 */
export function validerEtapes(etapes: EtapeForm[]): ResultatEtapes {
  if (!Array.isArray(etapes) || etapes.length !== 5) return { ok: false, erreur: 'Les étapes ne sont pas valides.' };
  const stages: EtapeEnregistree[] = [];
  for (const e of etapes) {
    if (!DISCIPLINES.includes(e.disc)) return { ok: false, erreur: 'Les étapes ne sont pas valides.' };
    const nom = NOM_DISCIPLINE[e.disc];
    const brut = estTransition(e.disc) ? null : nombre(e.distance);
    if (brut != null && !(Number.isFinite(brut) && brut >= 0)) return { ok: false, erreur: `La distance de l'étape « ${nom} » n'est pas valide.` };
    const sport = sportDeDiscipline(e.disc);
    const km = brut == null || brut === 0 ? null : e.disc === 'swim' ? brut / 1000 : brut;
    if (km != null && sport && km > MAX_KM[e.disc as 'swim' | 'bike' | 'run']) return { ok: false, erreur: `La distance de l'étape « ${nom} » est trop grande.` };
    const min = minutesDe(e);
    if (min != null && !(Number.isFinite(min) && min >= 1 && min <= 1440)) return { ok: false, erreur: `Le temps de l'étape « ${nom} » doit être entre 1 minute et 24 heures.` };
    stages.push({ disc: e.disc, km: km == null ? null : Math.round(km * 1000) / 1000, min });
  }
  if (stages.every((s) => s.km == null && s.min == null)) return { ok: true, stages: null, km: null, minutes: null };
  const distances = stages.filter((s) => s.km != null);
  const km = distances.length ? Math.round(distances.reduce((t, s) => t + (s.km as number), 0) * 1000) / 1000 : null;
  const complet = stages.every((s) => s.min != null);
  const minutes = complet ? stages.reduce((t, s) => t + (s.min as number), 0) : null;
  if (minutes != null && minutes > 72 * 60) return { ok: false, erreur: 'Le temps total des étapes dépasse 72 heures.' };
  return { ok: true, stages, km, minutes };
}

/** Les étapes lues dans la base (contenu qu'on ne croit pas sur parole) → le formulaire ; des étapes vides si la colonne est vide ou illisible. */
export function etapesDepuisBase(brut: unknown, type: string): EtapeForm[] {
  const vides = etapesVides(type);
  if (!Array.isArray(brut) || brut.length !== 5) return vides;
  const lues: EtapeForm[] = [];
  for (let i = 0; i < 5; i++) {
    const s = brut[i] as Record<string, unknown> | null;
    if (!s || s.disc !== vides[i].disc) return vides;
    const km = Number(s.km);
    const min = Number(s.min);
    const metres = Number.isFinite(km) && km > 0 && km < 1000 ? (s.disc === 'swim' ? String(Math.round(km * 1000)) : String(km).replace('.', ',')) : '';
    const ok = Number.isInteger(min) && min >= 1 && min <= 1440;
    lues.push({ disc: vides[i].disc, distance: estTransition(vides[i].disc) ? '' : metres, heures: ok && min >= 60 ? String(Math.floor(min / 60)) : '', minutes: ok ? String(min % 60) : '' });
  }
  return lues;
}

/** L'allure ou la vitesse d'une étape (nage : au 100 m ; vélo : km/h ; course : au km) ; null sans distance ou sans temps. */
export function allureEtape(e: EtapeForm): { libelle: string; valeur: string } | null {
  const sport = sportDeDiscipline(e.disc);
  const brut = nombre(e.distance);
  const min = minutesDe(e);
  if (!sport || brut == null || !Number.isFinite(brut) || min == null || !Number.isFinite(min)) return null;
  return allureMoyenne(sport, e.disc === 'swim' ? brut / 1000 : brut, min);
}

/** Le temps total des étapes en minutes quand chaque étape en a un, sinon null (même règle que validerEtapes, sans erreur). */
export function totalEtapes(etapes: EtapeForm[]): number | null {
  let total = 0;
  for (const e of etapes) {
    const m = minutesDe(e);
    if (m == null || !Number.isFinite(m)) return null;
    total += m;
  }
  return total;
}
