import { CATALOGUE } from '../sports/catalogue-sports.ts';
import { estimerTss } from '../calendrier/ajouts.ts';

// Les entraînements d'Apple Santé (HKWorkout) transformés en lignes `activities`. Fonctions pures, sans réseau ni HealthKit : testées dans tests/sante/seances-apple.test.ts.
// Une séance déjà là (même sortie venue de Strava ou d'un autre import) n'est jamais doublée : on compare les heures, pas les identifiants.

/** Un entraînement lu dans Santé, réduit à ce qu'on utilise. */
export interface EntrainementApple {
  uuid: string;
  /** Valeur de HKWorkoutActivityType (running = 37…). */
  type: number;
  debut: Date;
  fin: Date;
  dureeSec: number;
  distanceM: number | null;
  energieKcal: number | null;
  fcMoyenne: number | null;
}

/** Une séance déjà enregistrée (colonnes lues dans `activities`). `start_date_local` : l'heure du mur, lue comme du UTC (c'est ainsi que Strava et l'app l'écrivent). */
export interface SeanceExistante {
  start_date_local: string;
  elapsed_time: number | null;
  moving_time: number | null;
}

export interface LigneSeanceApple {
  client_id: string;
  source: 'apple_sante';
  category: 'entrainement';
  name: string;
  sport: string;
  start_date_local: string;
  elapsed_time: number;
  moving_time: number;
  distance_km: number | null;
  avg_heartrate: number | null;
  calories: number | null;
  has_heartrate: boolean;
  tss: number;
}

/** HKWorkoutActivityType → type de sport de Rush (le même vocabulaire que Strava). Ce qui n'est pas ici est ignoré, sauf si c'est « autre » (3000), gardé en « Autre sport ». */
const SPORT_DE_TYPE: Record<number, string> = {
  37: 'Run', //                        course
  13: 'Ride', //                       vélo
  74: 'Handcycle',
  46: 'Swim',
  50: 'WeightTraining', //             musculation
  20: 'WeightTraining', //             renforcement fonctionnel
  59: 'Workout', //                    gainage
  11: 'Workout', //                    cross-training
  63: 'HighIntensityIntervalTraining',
  73: 'Workout', //                    cardio mixte
  57: 'Yoga',
  66: 'Pilates',
  16: 'Elliptical',
  44: 'StairStepper',
  35: 'Rowing',
  24: 'Hike',
  52: 'Walk',
  60: 'NordicSki',
  61: 'AlpineSki',
  67: 'Snowboard',
  41: 'Soccer',
  48: 'Tennis',
  9: 'RockClimbing',
  82: 'Triathlon',
  3000: 'Other',
};

/** Une marche de moins de 20 minutes est un trajet, pas un entraînement ; tout le reste doit durer au moins 3 minutes. */
const DUREE_MIN_SEC = 180;
const MARCHE_MIN_SEC = 20 * 60;

const NOM = new Map(CATALOGUE.map((s) => [s.type, s.nom]));

export function sportDepuisApple(type: number): string | null {
  return SPORT_DE_TYPE[type] ?? null;
}

const deux = (n: number) => String(n).padStart(2, '0');
/** L'heure du mur de l'iPhone, écrite comme l'app le fait : « 2026-11-04T07:30:00 », sans fuseau. */
export const heureDuMur = (d: Date): string => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}T${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`;
const murEnMs = (d: Date): number => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds());

/** Deux séances se chevauchent d'au moins la moitié de la plus courte : c'est la même sortie vue par deux sources. */
function memeSortie(debut: number, fin: number, autre: SeanceExistante): boolean {
  const d2 = Date.parse(autre.start_date_local.length === 19 ? `${autre.start_date_local}Z` : autre.start_date_local);
  if (!Number.isFinite(d2)) return false;
  const duree2 = (autre.elapsed_time ?? autre.moving_time ?? 0) * 1000;
  const f2 = d2 + duree2;
  const commun = Math.min(fin, f2) - Math.max(debut, d2);
  const courte = Math.min(fin - debut, duree2 || fin - debut);
  return commun > 0 && commun >= courte * 0.5;
}

export interface ResultatSeancesApple {
  lignes: LigneSeanceApple[];
  /** Déjà là (importée avant, ou même sortie qu'une séance existante). */
  doublons: number;
  /** Trop courte, valeur absurde ou sport qu'on ne garde pas. */
  ignorees: number;
}

/**
 * @param existantes séances déjà en base sur la période (toutes sources)
 * @param dejaImportes `client_id` Apple déjà écrits (« apple-<uuid> »)
 */
export function lignesSeancesApple(entrainements: readonly EntrainementApple[], existantes: readonly SeanceExistante[], dejaImportes: ReadonlySet<string> = new Set()): ResultatSeancesApple {
  const lignes: LigneSeanceApple[] = [];
  let doublons = 0;
  let ignorees = 0;
  const prises: { debut: number; fin: number }[] = [];
  for (const e of [...entrainements].sort((a, b) => a.debut.getTime() - b.debut.getTime())) {
    const sport = sportDepuisApple(e.type);
    const duree = Math.round(e.dureeSec);
    const bonne = sport != null && Number.isFinite(duree) && duree >= DUREE_MIN_SEC && duree <= 86_400 && !(sport === 'Walk' && duree < MARCHE_MIN_SEC);
    if (!bonne || sport == null) {
      ignorees++;
      continue;
    }
    const clientId = `apple-${e.uuid}`;
    const debut = murEnMs(e.debut);
    const fin = debut + duree * 1000;
    if (dejaImportes.has(clientId) || existantes.some((x) => memeSortie(debut, fin, x)) || prises.some((p) => Math.min(fin, p.fin) - Math.max(debut, p.debut) > 0)) {
      doublons++;
      continue;
    }
    prises.push({ debut, fin });
    const km = e.distanceM != null && e.distanceM > 0 && e.distanceM <= 5_000_000 ? Math.round(e.distanceM) / 1000 : null;
    const fc = e.fcMoyenne != null && e.fcMoyenne >= 30 && e.fcMoyenne <= 250 ? Math.round(e.fcMoyenne) : null;
    const kcal = e.energieKcal != null && e.energieKcal > 0 && e.energieKcal < 20_000 ? Math.round(e.energieKcal) : null;
    lignes.push({
      client_id: clientId,
      source: 'apple_sante',
      category: 'entrainement',
      name: NOM.get(sport) ?? 'Entraînement',
      sport,
      start_date_local: heureDuMur(e.debut),
      elapsed_time: duree,
      moving_time: duree,
      distance_km: km,
      avg_heartrate: fc,
      calories: kcal,
      has_heartrate: fc != null,
      tss: estimerTss(Math.round(duree / 60)),
    });
  }
  return { lignes, doublons, ignorees };
}
