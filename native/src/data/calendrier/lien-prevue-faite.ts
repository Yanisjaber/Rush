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
