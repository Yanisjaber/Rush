import { dateIsoLocale } from '../../outils/format';
import { sb } from '../supabase';
import type { ProgrammeForce, SerieForce } from '../../types';
import { resultat, UUID, type Resultat } from './commun';

const COLONNES_SERIE = 'id,activity_id,date,exercise_key,exercise_name,muscle_group,position,set_no,reps,weight_kg';
const COLONNES_PROGRAMME = 'id,name,exercises,notes,created_at';

// Les colonnes « rir » (répétitions en réserve) et « rest_s » (repos avant la série) viennent de migrations : tant qu'elles ne sont pas en base, on lit sans elles.
let rirDisponible = true;
const colonnesSerie = () => COLONNES_SERIE + (rirDisponible ? ',rir,rest_s' : '');
const colonneRirAbsente = (e: { code?: string; message?: string } | null) => !!e && (e.code === '42703' || e.code === 'PGRST204' || /\b(rir|rest_s)\b/i.test(String(e.message || '')));

/**
 * Séries des N derniers jours (les plus récentes d'abord), 10 ans par défaut : les records se cherchent dans tout l'historique.
 * Supabase ne renvoie qu'un certain nombre de lignes par requête (1000 par défaut) : on lit par pages, jusqu'à `limite` séries.
 * Le tri a un second critère (id) pour que les pages ne se chevauchent pas quand plusieurs séries ont la même date.
 */
export async function chargerSeriesForce(userId: string, jours = 3650, limite = 5000): Promise<Resultat<SerieForce[]>> {
  const depuis = new Date();
  depuis.setDate(depuis.getDate() - jours);
  const PAGE = 1000;
  const lignes: SerieForce[] = [];
  const lirePage = (debut: number) =>
    sb
      .from('strength_sets')
      .select(colonnesSerie())
      .eq('user_id', userId)
      .gte('date', dateIsoLocale(depuis))
      .order('date', { ascending: false })
      .order('id', { ascending: true })
      .range(debut, Math.min(debut + PAGE, limite) - 1);
  for (let debut = 0; debut < limite; debut += PAGE) {
    let r = await lirePage(debut);
    if (r.error && rirDisponible && colonneRirAbsente(r.error)) {
      rirDisponible = false; // pas encore de colonne rir : on relit sans
      r = await lirePage(debut);
    }
    if (r.error) return resultat(r, 'Impossible de charger ton carnet de force.');
    const page = (r.data as unknown as SerieForce[]) || [];
    lignes.push(...page);
    if (page.length < PAGE) break; // dernière page
  }
  return { data: lignes, erreur: '' };
}

export async function chargerProgrammes(userId: string): Promise<Resultat<ProgrammeForce[]>> {
  const r = await sb.from('strength_programs').select(COLONNES_PROGRAMME).eq('user_id', userId).order('created_at', { ascending: true }).limit(100);
  return resultat(r, 'Impossible de charger tes programmes.');
}

/** Les séries de force faites sur une période (leur date et leur séance : le calendrier en compte le nombre par jour, sauf pour la séance en cours). */
export async function chargerSeriesPeriode(userId: string, debutIso: string, finIso: string): Promise<Resultat<{ date: string; activity_id: string | null }[]>> {
  const r = await sb.from('strength_sets').select('date, activity_id').eq('user_id', userId).gte('date', debutIso).lte('date', finIso).limit(3000);
  return resultat(r, 'Impossible de charger tes séries de force.');
}

/** Séries explicitement rattachées à cette activité. */
export async function chargerSeriesSeance(userId: string, activityId: string): Promise<Resultat<SerieForce[]>> {
  const lire = () => sb.from('strength_sets').select(colonnesSerie()).eq('user_id', userId).eq('activity_id', activityId).order('position').order('set_no').order('id');
  let r = await lire();
  if (r.error && rirDisponible && colonneRirAbsente(r.error)) {
    rirDisponible = false;
    r = await lire();
  }
  return resultat(r, 'Impossible de charger les séries de cette activité.');
}

/** Toutes les séries du carnet pour une liste d'exercices (pour comparer une séance à ce que tu avais fait avant), par pages comme `chargerSeriesForce`. */
export async function chargerHistoriqueExercices(userId: string, cles: string[], limite = 5000): Promise<Resultat<SerieForce[]>> {
  if (!cles.length) return { data: [], erreur: '' };
  const PAGE = 1000;
  const lignes: SerieForce[] = [];
  const lirePage = (debut: number) =>
    sb.from('strength_sets').select(colonnesSerie()).eq('user_id', userId).in('exercise_key', cles).order('date', { ascending: false }).order('id', { ascending: true }).range(debut, Math.min(debut + PAGE, limite) - 1);
  for (let debut = 0; debut < limite; debut += PAGE) {
    let r = await lirePage(debut);
    if (r.error && rirDisponible && colonneRirAbsente(r.error)) {
      rirDisponible = false;
      r = await lirePage(debut);
    }
    if (r.error) return resultat(r, "Impossible de charger l'historique de ces exercices.");
    const page = (r.data as unknown as SerieForce[]) || [];
    lignes.push(...page);
    if (page.length < PAGE) break;
  }
  return { data: lignes, erreur: '' };
}

/** Ce qui identifie l'exercice et la séance d'une nouvelle série (le reste vient de la saisie). */
export interface BaseSerie {
  activity_id: string;
  date: string;
  exercise_key: string;
  exercise_name: string;
  muscle_group: string;
  position: number;
  set_no: number;
}

export interface ValeursSerieBase {
  reps: number;
  weight_kg: number;
  rir: number | null;
  rest_s: number | null;
}

/** Ajoute une série à une séance (la base vérifie par RLS que la séance est bien à toi) et renvoie la ligne créée. */
export async function ajouterSerie(userId: string, base: BaseSerie, v: ValeursSerieBase): Promise<Resultat<SerieForce>> {
  if (!UUID.test(base.activity_id)) return { data: null, erreur: 'Séance introuvable.' };
  const r = await sb.from('strength_sets').insert({ ...base, ...v, user_id: userId }).select(colonnesSerie()).single();
  return resultat(r, "Impossible d'ajouter la série.");
}

/** Modifie les répétitions, le poids, le RIR et le repos d'une série. */
export async function modifierSerie(userId: string, id: string, v: ValeursSerieBase): Promise<Resultat<SerieForce>> {
  if (!UUID.test(id)) return { data: null, erreur: 'Série introuvable.' };
  const r = await sb.from('strength_sets').update(v).eq('id', id).eq('user_id', userId).select(colonnesSerie()).single();
  return resultat(r, 'Impossible de modifier la série.');
}

/** Range les exercices d'une séance dans cet ordre : la position de chaque exercice (celle de toutes ses séries) est réécrite. */
export async function ordonnerExercices(userId: string, activityId: string, ordre: string[]): Promise<Resultat<null>> {
  if (!UUID.test(activityId)) return { data: null, erreur: 'Séance introuvable.' };
  for (let i = 0; i < ordre.length; i++) {
    const r = await sb.from('strength_sets').update({ position: i }).eq('user_id', userId).eq('activity_id', activityId).eq('exercise_key', ordre[i]);
    if (r.error) return resultat(r, "Impossible de réordonner les exercices.");
  }
  return { data: null, erreur: '' };
}

export async function supprimerSerie(userId: string, id: string): Promise<Resultat<null>> {
  if (!UUID.test(id)) return { data: null, erreur: 'Série introuvable.' };
  const r = await sb.from('strength_sets').delete().eq('id', id).eq('user_id', userId);
  return r.error ? resultat(r, 'Impossible de supprimer la série.') : { data: null, erreur: '' };
}
