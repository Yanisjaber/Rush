// Modifier le carnet d'une séance de muscu à la main : lecture des champs saisis, contrôle des bornes (les mêmes que la base :
// répétitions 0-1000, poids 0-2000 kg, RIR 0-10, repos 0-3600 s), valeurs proposées pour une nouvelle série, repos mesuré par le chrono.
import type { SerieForce } from '../types.ts';

/** Ce que l'utilisateur a tapé, champ par champ (du texte : il peut être vide ou faux). */
export interface BrutSerie {
  reps: string;
  poids: string;
  rir: string;
  repos: string;
}

/** Les valeurs d'une série prêtes à être enregistrées. */
export interface ValeursSerie {
  reps: number;
  weight_kg: number;
  rir: number | null;
  rest_s: number | null;
}

export type ResultatSerie = ({ ok: true } & ValeursSerie) | { ok: false; erreur: string };

const virgule = (t: string) => t.trim().replace(',', '.');

/** Un nombre tapé (virgule ou point) ; null si le champ est vide, NaN si ce n'est pas un nombre. */
export function lireNombre(t: string): number | null {
  const v = virgule(t);
  if (v === '') return null;
  return /^\d+(\.\d+)?$/.test(v) ? Number(v) : Number.NaN;
}

/** Un repos tapé : « 90 » (secondes) ou « 1:30 » (minutes:secondes) ; null si vide, NaN si incompréhensible. */
export function lireRepos(t: string): number | null {
  const v = t.trim();
  if (v === '') return null;
  const mmss = /^(\d{1,3}):([0-5]\d)$/.exec(v);
  if (mmss) return Number(mmss[1]) * 60 + Number(mmss[2]);
  return /^\d+$/.test(v) ? Number(v) : Number.NaN;
}

export function validerSerie(b: BrutSerie): ResultatSerie {
  const reps = lireNombre(b.reps);
  if (reps == null || !Number.isInteger(reps) || reps < 0 || reps > 1000) return { ok: false, erreur: 'Répétitions : un nombre entier entre 0 et 1 000.' };
  const poids = lireNombre(b.poids) ?? 0; // un exercice au poids du corps : champ vide = 0 kg
  if (Number.isNaN(poids) || poids < 0 || poids > 2000) return { ok: false, erreur: 'Poids : un nombre entre 0 et 2 000 kg.' };
  const rir = lireNombre(b.rir);
  if (rir != null && (!Number.isInteger(rir) || rir < 0 || rir > 10)) return { ok: false, erreur: 'RIR : un nombre entier entre 0 et 10, ou rien.' };
  const repos = lireRepos(b.repos);
  if (repos != null && (!Number.isInteger(repos) || repos < 0 || repos > 3600)) return { ok: false, erreur: 'Récupération : en secondes ou en minutes:secondes (1:30), 60 minutes au plus.' };
  return { ok: true, reps, weight_kg: Math.round(poids * 10) / 10, rir, rest_s: repos };
}

const texteNombre = (n: number) => String(n).replace('.', ',');

/** Les champs d'une série qui existe déjà. */
export function brutDe(s: Pick<SerieForce, 'reps' | 'weight_kg' | 'rir' | 'rest_s'>): BrutSerie {
  return {
    reps: String(s.reps),
    poids: texteNombre(Number(s.weight_kg)),
    rir: s.rir != null ? String(s.rir) : '',
    repos: s.rest_s != null ? String(s.rest_s) : '',
  };
}

/** Une nouvelle série démarre comme la précédente (même poids, mêmes répétitions) ; le RIR et la récupération restent vides (la récupération se mesure après la série, pas avant). */
export function brutSuivante(lignes: Pick<SerieForce, 'reps' | 'weight_kg'>[]): BrutSerie {
  const derniere = lignes[lignes.length - 1];
  return {
    reps: derniere ? String(derniere.reps) : '',
    poids: derniere ? texteNombre(Number(derniere.weight_kg)) : '',
    rir: '',
    repos: '',
  };
}

/** La récupération mesurée : secondes écoulées entre la dernière série validée et maintenant (plafonné à 3600 comme la base) ; null s'il n'y a pas de série validée avant. */
export function reposMesure(derniereValidation: number | null | undefined, maintenant: number): number | null {
  if (derniereValidation == null) return null;
  return Math.min(3600, Math.max(0, Math.round((maintenant - derniereValidation) / 1000)));
}

/** Numéro de la prochaine série d'un exercice (60 au plus, comme la base) ; null si l'exercice est plein. */
export function prochainNumero(lignes: Pick<SerieForce, 'set_no'>[]): number | null {
  const n = lignes.reduce((m, s) => Math.max(m, Number(s.set_no) || 0), 0) + 1;
  return n > 60 ? null : n;
}

/** Même ordre que la lecture en base : exercice (position), puis numéro de série, puis identifiant. */
export function trierSeries(series: SerieForce[]): SerieForce[] {
  return [...series].sort((a, b) => a.position - b.position || a.set_no - b.set_no || String(a.id).localeCompare(String(b.id)));
}
