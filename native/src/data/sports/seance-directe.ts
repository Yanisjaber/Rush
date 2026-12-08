// L'enregistreur de séance : les calculs (durée, résumé, série proposée, lignes écrites en base). Fonctions pures, sans réseau ni écran.
import type { LigneSortie } from '../calendrier/ajouts.ts';
import type { Exercice } from './exercices.ts';
import { estimerTss } from '../calendrier/ajouts.ts';
import type { BrutSerie } from './edition-serie.ts';
import type { Prevue, ProgrammeForce, SerieForce } from '../types.ts';
import { familleAffichage } from './familles.ts';

/** Un exercice de la séance en cours, dans l'ordre où on l'a ajouté. */
export type ExerciceSeance = Pick<Exercice, 'cle' | 'nom' | 'groupe'>;

/** « 42:15 », ou « 1:02:15 » au-delà d'une heure. */
export function chronoSeance(secondes: number): string {
  const s = Math.max(0, Math.floor(secondes));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}

/** La durée écoulée depuis le début, en secondes entières. */
export const dureeSeance = (debutMs: number, maintenantMs: number): number => Math.max(0, Math.floor((maintenantMs - debutMs) / 1000));

/** Séries, volume (kg soulevés) et nombre d'exercices travaillés de la séance. */
export function resumeSeance(series: Pick<SerieForce, 'reps' | 'weight_kg' | 'exercise_key'>[]): { series: number; volume: number; exercices: number } {
  const volume = series.reduce((t, s) => t + Number(s.reps) * Number(s.weight_kg), 0);
  return { series: series.length, volume: Math.round(volume), exercices: new Set(series.map((s) => s.exercise_key)).size };
}

const texteNombre = (n: number) => String(n).replace('.', ',');

/**
 * La série proposée pour un exercice. Avec `numero` (le numéro de la série à faire) : celle du MÊME numéro à la séance précédente, si elle existe
 * (la série 3 d'aujourd'hui se compare à la série 3 de la dernière fois). Sinon la même que la dernière faite pendant cette séance ;
 * sinon celle qui a fini la séance précédente (`historique` = séries passées de l'exercice, les plus récentes d'abord) ; sinon 10 répétitions à vide.
 */
export function serieProposee(deLaSeance: Pick<SerieForce, 'reps' | 'weight_kg'>[], historique: Pick<SerieForce, 'reps' | 'weight_kg' | 'date' | 'set_no'>[] = [], numero?: number): BrutSerie {
  const derniere = deLaSeance[deLaSeance.length - 1];
  const dernierJour = historique.length ? historique.reduce((m, s) => (String(s.date) > m ? String(s.date) : m), '') : '';
  const jour = historique.filter((s) => String(s.date) === dernierJour);
  const memeNumero = numero != null ? jour.find((s) => Number(s.set_no) === numero) : undefined;
  if (memeNumero) return { reps: String(memeNumero.reps), poids: texteNombre(Number(memeNumero.weight_kg)), rir: '', repos: '' };
  if (derniere) return { reps: String(derniere.reps), poids: texteNombre(Number(derniere.weight_kg)), rir: '', repos: '' };
  if (jour.length) {
    const fin = jour.reduce((a, b) => (Number(b.set_no) >= Number(a.set_no) ? b : a));
    return { reps: String(fin.reps), poids: texteNombre(Number(fin.weight_kg)), rir: '', repos: '' };
  }
  return { reps: '10', poids: '0', rir: '', repos: '' };
}

/** Pour le fil de la séance : un exercice est « fait » dès qu'il a des séries et que ce n'est plus l'exercice courant. */
export function etatExercice(cle: string, courant: string | null, series: Pick<SerieForce, 'exercise_key'>[]): 'courant' | 'fait' | 'vide' {
  if (cle === courant) return 'courant';
  return series.some((s) => s.exercise_key === cle) ? 'fait' : 'vide';
}

const deux = (n: number) => String(n).padStart(2, '0');
/** L'heure locale « AAAA-MM-JJTHH:MM:SS » telle que la stockent les activités. */
export function isoLocal(d: Date): string {
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}T${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`;
}

/** La ligne écrite au démarrage : une séance de muscu saisie à la main, d'une minute (la durée réelle est mise à jour en route et à la fin). */
export function ligneDemarrage(debut: Date): LigneSortie {
  return {
    source: 'manual',
    category: 'entrainement',
    name: 'Séance de muscu',
    start_date_local: isoLocal(debut),
    sport: 'WeightTraining',
    moving_time: 60,
    tss: estimerTss(1, 5),
    rpe: null,
    sensation: null,
    distance_km: null,
    total_elevation_gain: null,
    avg_heartrate: null,
    user_notes: null,
  };
}

export interface FinSeance {
  nom: string;
  /** Effort ressenti de 1 à 10, ou null. */
  rpe: number | null;
}

/** La ligne écrite à la fin : le nom, l'effort, la durée réelle (une minute au moins) et la charge estimée à partir d'elles. */
export function ligneFin(debut: string, dureeS: number, fin: FinSeance): { ok: true; ligne: LigneSortie } | { ok: false; erreur: string } {
  const nom = fin.nom.trim().replace(/\s+/g, ' ') || 'Séance de muscu';
  if (nom.length > 120) return { ok: false, erreur: 'Le nom est trop long (120 caractères au plus).' };
  if (fin.rpe != null && !(Number.isInteger(fin.rpe) && fin.rpe >= 1 && fin.rpe <= 10)) return { ok: false, erreur: "L'effort ressenti doit être entre 1 et 10." };
  const secondes = Math.min(24 * 3600, Math.max(60, Math.round(dureeS)));
  return {
    ok: true,
    ligne: { ...ligneDemarrage(new Date(0)), name: nom, start_date_local: debut, moving_time: secondes, rpe: fin.rpe, tss: estimerTss(Math.max(1, Math.round(secondes / 60)), fin.rpe ?? 5) },
  };
}

/**
 * Le programme relié à la séance de muscu PRÉVUE aujourd'hui (ni compétition, ni autre sport), ou null.
 * Sans programme relié, la séance est libre : le chrono part tout de suite.
 */
export function programmePrevuAujourdhui(planifiees: Prevue[] | null | undefined, programmes: ProgrammeForce[] | null | undefined, jourIso: string): ProgrammeForce | null {
  const prevue = (planifiees ?? []).find((x) => String(x.date).slice(0, 10) === jourIso && x.category !== 'competition' && familleAffichage(x.sport) === 'muscu' && !!x.programme_id);
  if (!prevue) return null;
  const prog = (programmes ?? []).find((x) => x.id === prevue.programme_id) ?? null;
  return prog && Array.isArray(prog.exercises) && prog.exercises.length > 0 ? prog : null;
}

/** Les exercices d'un programme, dans l'ordre, tels que l'enregistreur les garde. */
export const exercicesDuProgramme = (prog: ProgrammeForce): ExerciceSeance[] => prog.exercises.map((e) => ({ cle: e.key, nom: e.name, groupe: e.group }));

/**
 * Les lignes à faire d'un exercice : retire la ligne `k` (validée ou supprimée). Les lignes suivantes, et ce qu'on y avait saisi (clés « exercice#indice »), remontent d'un cran.
 * `nb` = combien de lignes à faire il y avait (1 par défaut) ; `minimum` = combien il en reste au moins (1 après une validation : la suite est proposée ; 0 si on retire une ligne).
 */
export function retirerLigneAVenir<T>(brouillons: Record<string, T>, nb: number | undefined, cle: string, k: number, minimum: number): { brouillons: Record<string, T>; nb: number } {
  const suite: Record<string, T> = {};
  for (const [c, v] of Object.entries(brouillons)) {
    const m = /^(.*)#(\d+)$/.exec(c);
    if (!m || m[1] !== cle) suite[c] = v;
    else if (Number(m[2]) < k) suite[c] = v;
    else if (Number(m[2]) > k) suite[`${cle}#${Number(m[2]) - 1}`] = v;
  }
  return { brouillons: suite, nb: Math.max(minimum, (nb ?? 1) - 1) };
}

/**
 * Combien de séries proposer à l'ouverture d'un exercice : le nombre de séries de la dernière séance où il a été fait (au moins 1, au plus 60) ; 1 s'il n'a jamais été fait.
 * `historique` = les séries de cet exercice dans les séances d'avant (pas la séance en cours).
 */
export function nbSeriesDerniereFois(historique: Pick<SerieForce, 'date' | 'activity_id'>[]): number {
  const groupes = new Map<string, { jour: string; n: number }>();
  for (const s of historique) {
    const jour = String(s.date).slice(0, 10);
    const cle = s.activity_id ?? `jour:${jour}`;
    const g = groupes.get(cle);
    if (g) g.n += 1;
    else groupes.set(cle, { jour, n: 1 });
  }
  let derniere: { jour: string; n: number } | null = null;
  for (const g of groupes.values()) if (!derniere || g.jour > derniere.jour) derniere = g;
  return derniere ? Math.min(60, Math.max(1, derniere.n)) : 1;
}
