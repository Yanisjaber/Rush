// Le catalogue des sources d'activités et de santé qu'on veut dans Rush (écran Paramètres › Connexions).
// Seules les sources dont le code existe sont « disponibles » : aujourd'hui Strava. Les autres sont « bientôt » tant que leur accès
// n'est pas débloqué chez la marque (voir docs/installation/SOURCES_ACTIVITES.md). Passer une source à `disponible` = écrire sa connexion avant.

export type EtatSource = 'connecte' | 'disponible' | 'bientot';

export type DonneeSource = 'Séances' | 'Parcours' | 'Puissance' | 'FC' | 'Sommeil' | 'Récupération' | 'Muscu' | 'Natation' | 'Plans' | 'Forme';

export interface Source {
  id: string;
  nom: string;
  /** Les 1 ou 2 lettres de la pastille (on ne copie pas les logos des marques ; Strava garde le sien, voir CarteStrava). */
  initiale: string;
  /** Ce qu'elle apporte à Rush. */
  apporte: readonly DonneeSource[];
  /** Une phrase pour la feuille de détail. */
  phrase: string;
  /** Vrai si le code de connexion existe. */
  branchable: boolean;
}

export const SOURCES: readonly Source[] = [
  { id: 'strava', nom: 'Strava', initiale: 'S', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Tes sorties arrivent toutes seules, avec leurs puissances et leurs courbes.', branchable: true },
  { id: 'apple', nom: 'Apple Santé', initiale: 'A', apporte: ['Séances', 'FC', 'Sommeil'], phrase: 'Séances, sommeil et fréquence cardiaque de ton iPhone et de ta montre.', branchable: false },
  { id: 'garmin', nom: 'Garmin', initiale: 'G', apporte: ['Séances', 'Parcours', 'Sommeil'], phrase: "En attente de l'accès de Garmin. Les nuits déjà importées restent affichées.", branchable: false },
  { id: 'polar', nom: 'Polar', initiale: 'P', apporte: ['Séances', 'FC', 'Parcours'], phrase: 'Séances, fréquence cardiaque et parcours depuis Polar Flow.', branchable: false },
  { id: 'wahoo', nom: 'Wahoo', initiale: 'W', apporte: ['Séances', 'Puissance', 'Parcours'], phrase: 'Tes sorties vélo depuis les compteurs Wahoo.', branchable: false },
  { id: 'suunto', nom: 'Suunto', initiale: 'Su', apporte: ['Séances', 'Parcours', 'FC'], phrase: 'Séances et parcours des montres Suunto.', branchable: false },
  { id: 'coros', nom: 'COROS', initiale: 'C', apporte: ['Séances', 'Parcours', 'FC'], phrase: 'Séances et parcours des montres COROS.', branchable: false },
  { id: 'whoop', nom: 'Whoop', initiale: 'Wh', apporte: ['Sommeil', 'Récupération', 'FC'], phrase: 'Sommeil et récupération mesurés par ton bracelet.', branchable: false },
  { id: 'oura', nom: 'Oura', initiale: 'O', apporte: ['Sommeil', 'Récupération'], phrase: 'Sommeil et récupération mesurés par ta bague.', branchable: false },
  { id: 'fitbit', nom: 'Fitbit', initiale: 'F', apporte: ['Sommeil', 'FC', 'Séances'], phrase: 'Sommeil, fréquence cardiaque et séances Fitbit.', branchable: false },
  { id: 'health', nom: 'Health Connect', initiale: 'H', apporte: ['Séances', 'FC', 'Sommeil'], phrase: "L'équivalent d'Apple Santé sur Android.", branchable: false },
  { id: 'komoot', nom: 'Komoot', initiale: 'K', apporte: ['Parcours', 'Séances'], phrase: 'Tes parcours et sorties Komoot.', branchable: false },
  { id: 'zwift', nom: 'Zwift', initiale: 'Z', apporte: ['Séances', 'Puissance'], phrase: 'Tes séances vélo en salle.', branchable: false },
  { id: 'swim', nom: 'Swim.com', initiale: 'Sw', apporte: ['Natation'], phrase: 'Tes séances de natation et leurs longueurs.', branchable: false },
  { id: 'tp', nom: 'TrainingPeaks', initiale: 'Tp', apporte: ['Plans', 'Séances'], phrase: 'Tes plans et tes séances TrainingPeaks.', branchable: false },
  { id: 'inter', nom: 'Intervals.icu', initiale: 'Ic', apporte: ['Séances', 'Forme'], phrase: 'Séances et courbe de forme Intervals.icu.', branchable: false },
  { id: 'hevy', nom: 'Hevy', initiale: 'He', apporte: ['Muscu'], phrase: 'Exercices, séries et charges du carnet Hevy.', branchable: false },
  { id: 'strong', nom: 'Strong', initiale: 'St', apporte: ['Muscu'], phrase: 'Exercices, séries et charges du carnet Strong.', branchable: false },
];

/** L'état d'une source : connectée si on le sait, disponible si son code existe, sinon bientôt. Seule Strava peut être « connectée » pour l'instant. */
export function etatSource(s: Source, connectees: ReadonlySet<string>): EtatSource {
  if (connectees.has(s.id)) return 'connecte';
  return s.branchable ? 'disponible' : 'bientot';
}

const sansAccent = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Vrai si la recherche tape dans le nom de la source ou dans ce qu'elle apporte (« sommeil », « muscu »…). Accents et majuscules ignorés ; recherche vide = tout. */
export function correspond(s: Source, recherche: string): boolean {
  const r = sansAccent(recherche);
  if (!r) return true;
  return sansAccent(s.nom).includes(r) || s.apporte.some((d) => sansAccent(d).includes(r));
}

/** Les sources dans l'ordre d'affichage : connectées d'abord, puis disponibles, puis bientôt ; l'ordre du catalogue sinon. */
export function sourcesTriees(connectees: ReadonlySet<string>, recherche = ''): { source: Source; etat: EtatSource }[] {
  const poids: Record<EtatSource, number> = { connecte: 0, disponible: 1, bientot: 2 };
  return SOURCES.filter((s) => correspond(s, recherche)).map((source, i) => ({ source, etat: etatSource(source, connectees), i }))
    .sort((a, b) => poids[a.etat] - poids[b.etat] || a.i - b.i)
    .map(({ source, etat }) => ({ source, etat }));
}
