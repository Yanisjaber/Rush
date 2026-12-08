// Le lien entre une séance prévue et la séance faite qui lui correspond (pour le « prévu vs réalisé » du Bilan et de la page d'une activité).
// Trois niveaux, du plus fort au plus faible :
//   1. le choix de l'utilisateur : `activite_liee_id` (il a relié à la main) ;
//   2. « aucune » : `liee_aucune` (il a dit qu'aucune séance faite ne correspond : on ne relie pas toute seule) ;
//   3. le rapprochement automatique : même jour, même famille de sport, et on prend la paire la plus proche en durée (puis en distance).
// Rien n'est écrit en base ici : c'est un calcul à l'affichage.
import { familleSport } from '../sports/familles.ts';
import type { Prevue, Seance } from '../types.ts';

export type PrevueAvecLien = Prevue;

export interface LiensPrevueFaite {
  /** id de la séance prévue → id de la séance faite */
  parPrevue: Map<string, string>;
  /** id de la séance faite → id de la séance prévue */
  parFaite: Map<string, string>;
}

const jourDe = (iso: string): string => String(iso).slice(0, 10);

// Plus c'est petit, plus la paire se ressemble : l'écart de durée (en minutes), puis celui de distance (en km, pesé moins fort)
function distance(p: PrevueAvecLien, s: Seance): number {
  const durPrevue = Number(p.duration) > 0 ? Number(p.duration) : null;
  const dur = durPrevue != null ? Math.abs(durPrevue - (s.moving_time || 0) / 60) : 0;
  const kmPrevu = Number(p.km) > 0 ? Number(p.km) : null;
  const km = kmPrevu != null && s.distance_km != null ? Math.abs(kmPrevu - Number(s.distance_km)) : 0;
  return dur + km * 5;
}

export function relierPrevuesEtFaites(prevues: PrevueAvecLien[], seances: Seance[]): LiensPrevueFaite {
  const parPrevue = new Map<string, string>();
  const parFaite = new Map<string, string>();
  const lier = (p: string, s: string) => {
    parPrevue.set(p, s);
    parFaite.set(s, p);
  };
  const ids = new Set(seances.map((s) => s.id));

  // 1. les liens choisis à la main passent toujours en premier (si l'activité existe encore et n'est pas déjà prise)
  for (const p of prevues) {
    const cible = p.activite_liee_id;
    if (cible && ids.has(cible) && !parFaite.has(cible)) lier(p.id, cible);
  }

  // 3. le rapprochement automatique, sauf pour celles reliées et celles que l'utilisateur a mises sur « aucune »
  const paires: { p: string; s: string; d: number }[] = [];
  for (const p of prevues) {
    if (parPrevue.has(p.id) || p.liee_aucune) continue;
    const famille = familleSport(p.sport);
    for (const s of seances) {
      if (parFaite.has(s.id)) continue;
      if (jourDe(s.start_date_local) !== jourDe(p.date)) continue;
      if (familleSport(s.sport) !== famille) continue;
      paires.push({ p: p.id, s: s.id, d: distance(p, s) });
    }
  }
  // Les paires les plus proches d'abord ; à égalité, l'ordre des listes (stable)
  paires.sort((a, b) => a.d - b.d);
  for (const { p, s } of paires) {
    if (!parPrevue.has(p) && !parFaite.has(s)) lier(p, s);
  }
  return { parPrevue, parFaite };
}

// --- Choisir le lien à la main, depuis l'écran de modification d'une sortie ---------------------------------------------------------------
// Le choix s'écrit sur les séances prévues (colonnes activite_liee_id et liee_aucune) :
//   'auto'   : l'app relie toute seule (même jour, même sport) ;
//   'aucune' : aucune séance prévue ne correspond à cette sortie ;
//   un id    : la séance prévue choisie à la main.
export type ChoixLien = string;
export const LIEN_AUTO = 'auto';
export const LIEN_AUCUNE = 'aucune';

/** Une séance prévue modifiée par le choix : ses deux colonnes de lien après le choix. */
export interface ChangementLien {
  id: string;
  activite_liee_id: string | null;
  liee_aucune: boolean;
}

const FENETRE_JOURS = 7;
const enMs = (iso: string): number => new Date(`${jourDe(iso)}T12:00:00`).getTime();

/**
 * Les séances prévues qu'on peut relier à cette sortie : du même sport (même famille), à 7 jours près, ni compétition, ni déjà prises par une autre sortie
 * (par un lien à la main ou par le rapprochement automatique, calculé avec les sorties de la période). Les plus proches en date d'abord.
 */
export function prevuesProches(prevues: PrevueAvecLien[], seance: Pick<Seance, 'id' | 'sport' | 'start_date_local'>, seancesPeriode: Seance[] = [], jours = FENETRE_JOURS): PrevueAvecLien[] {
  const centre = enMs(seance.start_date_local);
  const famille = familleSport(seance.sport);
  const prises = relierPrevuesEtFaites(prevues, seancesPeriode).parPrevue; // prévue → sortie qui la prend
  const ecartJours = (p: PrevueAvecLien) => Math.abs(enMs(p.date) - centre) / 86400000;
  return prevues
    .filter((p) => {
      if (p.category === 'competition' || familleSport(p.sport) !== famille || ecartJours(p) > jours + 0.01) return false;
      const prise = p.activite_liee_id ?? prises.get(p.id) ?? null;
      return prise == null || prise === seance.id;
    })
    .sort((a, b) => ecartJours(a) - ecartJours(b) || jourDe(a.date).localeCompare(jourDe(b.date)));
}

/** La séance prévue actuellement reliée à cette sortie (à la main, ou par le rapprochement automatique), null s'il n'y en a pas. */
export function prevueReliee(prevues: PrevueAvecLien[], seances: Seance[], seanceId: string): string | null {
  return relierPrevuesEtFaites(prevues, seances).parFaite.get(seanceId) ?? null;
}

// Les séances prévues du même jour et du même sport que la sortie (celles que l'app relierait toute seule), hors celles déjà prises par une autre sortie
const memeJourMemeSport = (prevues: PrevueAvecLien[], seance: Pick<Seance, 'id' | 'sport' | 'start_date_local'>): PrevueAvecLien[] =>
  prevues.filter((p) => p.category !== 'competition' && jourDe(p.date) === jourDe(seance.start_date_local) && familleSport(p.sport) === familleSport(seance.sport) && (!p.activite_liee_id || p.activite_liee_id === seance.id));

/** Le choix actuel pour cette sortie : une séance prévue reliée à la main, « aucune », ou « auto ». */
export function choixLien(prevues: PrevueAvecLien[], seance: Pick<Seance, 'id' | 'sport' | 'start_date_local'>): ChoixLien {
  const main = prevues.find((p) => p.activite_liee_id === seance.id);
  if (main) return main.id;
  const memes = memeJourMemeSport(prevues, seance);
  return memes.length > 0 && memes.every((p) => p.liee_aucune) ? LIEN_AUCUNE : LIEN_AUTO;
}

/** Ce qu'il faut écrire pour passer au choix demandé : seulement les séances prévues dont une colonne change. */
export function changementsLien(prevues: PrevueAvecLien[], seance: Pick<Seance, 'id' | 'sport' | 'start_date_local'>, choix: ChoixLien): ChangementLien[] {
  const voulu = new Map<string, { activite_liee_id: string | null; liee_aucune: boolean }>();
  // Tout lien à la main vers cette sortie disparaît d'abord (sauf celui qu'on choisit)
  for (const p of prevues) if (p.activite_liee_id === seance.id) voulu.set(p.id, { activite_liee_id: null, liee_aucune: false });
  for (const p of memeJourMemeSport(prevues, seance)) {
    if (choix === LIEN_AUCUNE) voulu.set(p.id, { activite_liee_id: null, liee_aucune: true });
    else if (choix === LIEN_AUTO) voulu.set(p.id, { activite_liee_id: null, liee_aucune: false });
  }
  if (choix !== LIEN_AUCUNE && choix !== LIEN_AUTO) {
    const cible = prevues.find((p) => p.id === choix);
    if (cible) voulu.set(cible.id, { activite_liee_id: seance.id, liee_aucune: false });
  }
  const changes: ChangementLien[] = [];
  for (const [id, v] of voulu) {
    const avant = prevues.find((p) => p.id === id);
    if (avant && (avant.activite_liee_id ?? null) === v.activite_liee_id && Boolean(avant.liee_aucune) === v.liee_aucune) continue;
    changes.push({ id, ...v });
  }
  // On défait les liens avant d'en poser un (un index unique : une sortie ne va qu'avec une seule prévue)
  return changes.sort((a, b) => Number(b.activite_liee_id === null) - Number(a.activite_liee_id === null));
}
