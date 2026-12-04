import { sb } from '../supabase';
import type { Seance } from '../../types';
import type { LigneSortie } from '../../calendrier/ajouts';
import { COLONNES_SEANCE, resultat, UUID, type Resultat } from './commun';

/** Écrit une activité déjà faite (ligne validée par validerSortie) dans activities, avec source = 'manual' : une vraie ligne qu'on pourra modifier, contrairement à celles de Strava. */
export async function creerSortie(userId: string, ligne: LigneSortie): Promise<Resultat<Seance>> {
  const client_id = `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  const r = await sb.from('activities').insert({ ...ligne, user_id: userId, client_id }).select(COLONNES_SEANCE).single();
  return resultat(r, "Impossible d'enregistrer cette activité.");
}

/**
 * Cette activité existe-t-elle encore sur ton compte ? `true` ou `false` ; en cas d'erreur réseau on répond `true` (dans le doute, on ne jette pas une séance en cours).
 * Sert à l'enregistreur : une séance gardée sur le téléphone peut avoir été supprimée depuis.
 */
export async function sortieExiste(userId: string, id: string): Promise<boolean> {
  if (!UUID.test(String(id))) return false;
  const r = await sb.from('activities').select('id').eq('user_id', userId).eq('id', id).maybeSingle();
  if (r.error) return true;
  return !!r.data;
}

/**
 * Modifie une activité réalisée (ligne validée par validerSortie), de n'importe quelle source : la source et la catégorie d'origine ne sont jamais écrasées (retirées de la ligne ci-dessous).
 * Une activité Strava modifiée ici peut être réécrite par la synchro Strava suivante.
 */
export async function modifierSortie(userId: string, id: string, ligne: LigneSortie): Promise<Resultat<Seance>> {
  if (!UUID.test(String(id))) return { data: null, erreur: 'Activité introuvable.' };
  const { source: _source, category: _categorie, ...colonnes } = ligne;
  const r = await sb.from('activities').update(colonnes).eq('user_id', userId).eq('id', id).select(COLONNES_SEANCE).maybeSingle();
  const res = resultat<Seance | null>(r, "Impossible de modifier cette activité.");
  return res.erreur ? { data: null, erreur: res.erreur } : res.data ? { data: res.data, erreur: '' } : { data: null, erreur: 'Activité introuvable.' };
}

/** Supprime une activité saisie à la main (jamais une activité Strava). Dit « introuvable » si aucune ligne n'a été supprimée. */
export async function supprimerSortie(userId: string, id: string): Promise<{ erreur: string }> {
  if (!UUID.test(String(id))) return { erreur: 'Activité introuvable.' };
  const r = await sb.from('activities').delete().eq('user_id', userId).eq('id', id).eq('source', 'manual').select('id');
  const res = resultat<{ id: string }[]>(r, 'Impossible de supprimer cette activité.');
  if (res.erreur) return { erreur: res.erreur };
  return { erreur: res.data && res.data.length ? '' : 'Activité introuvable.' };
}

/** Met à jour la seule durée d'une activité saisie à la main (l'enregistreur de séance le fait en route, pour qu'une séance interrompue garde une durée juste). */
export async function majDureeSortie(userId: string, id: string, secondes: number): Promise<{ erreur: string }> {
  if (!UUID.test(String(id))) return { erreur: 'Activité introuvable.' };
  const moving_time = Math.min(24 * 3600, Math.max(60, Math.round(secondes)));
  const r = await sb.from('activities').update({ moving_time }).eq('user_id', userId).eq('id', id).eq('source', 'manual');
  return r.error ? { erreur: resultat(r, 'Impossible de mettre à jour la durée.').erreur } : { erreur: '' };
}
