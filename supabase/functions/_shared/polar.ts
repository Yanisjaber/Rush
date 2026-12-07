// Polar AccessLink : transformation d'un exercice Polar en ligne `activities`. Fonctions pures (aucun réseau, aucun Deno) : testées depuis native/tests/sante/polar.test.ts.
// Les jetons Polar ne sont jamais ici : ils vivent dans Vault (voir jetons.ts).

/** Un exercice tel que le renvoie GET /v3/exercises (champs utilisés seulement). */
export interface ExercicePolar {
  id: string;
  /** Heure du mur, sans fuseau : « 2026-12-01T07:30:00 ». */
  start_time: string;
  /** Durée ISO 8601 : « PT1H5M30S ». */
  duration: string;
  distance?: number | null;
  calories?: number | null;
  heart_rate?: { average?: number | null; maximum?: number | null } | null;
  sport?: string | null;
  detailed_sport_info?: string | null;
}

export interface SeanceExistante {
  start_date_local: string;
  elapsed_time: number | null;
  moving_time: number | null;
}

export interface LigneSeancePolar {
  client_id: string;
  source: "polar";
  category: "entrainement";
  name: string;
  sport: string;
  start_date_local: string;
  elapsed_time: number;
  moving_time: number;
  distance_km: number | null;
  avg_heartrate: number | null;
  max_heartrate: number | null;
  calories: number | null;
  has_heartrate: boolean;
  tss: number;
}

/** « PT1H5M30S » → 3930 secondes. null si ce n'est pas une durée lisible. */
export function dureeIso(iso: unknown): number | null {
  const m = /^P(?:(\d+)D)?T?(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(String(iso ?? ""));
  if (!m || (!m[1] && !m[2] && !m[3] && !m[4])) return null;
  return Math.round((Number(m[1] ?? 0) * 86400) + Number(m[2] ?? 0) * 3600 + Number(m[3] ?? 0) * 60 + Number(m[4] ?? 0));
}

/** Les mots du sport Polar (détaillé d'abord, puis général) vers le type de sport de Rush. null = on ne garde pas. */
export function sportDepuisPolar(sport?: string | null, detail?: string | null): { type: string; nom: string } | null {
  const t = `${detail ?? ""} ${sport ?? ""}`.toUpperCase();
  const a = (...mots: string[]) => mots.some((m) => t.includes(m));
  if (a("TRAIL")) return { type: "TrailRun", nom: "Trail" };
  if (a("TREADMILL", "RUNNING", "JOGGING")) return { type: "Run", nom: "Course à pied" };
  if (a("MOUNTAIN_BIK", "MTB")) return { type: "MountainBikeRide", nom: "VTT" };
  if (a("GRAVEL")) return { type: "GravelRide", nom: "Gravel" };
  if (a("INDOOR_CYCLING", "VIRTUAL")) return { type: "VirtualRide", nom: "Vélo virtuel" };
  if (a("CYCLING", "BIKING", "SPINNING")) return { type: "Ride", nom: "Vélo de route" };
  if (a("SWIM")) return { type: "Swim", nom: "Natation" };
  if (a("TRIATHLON")) return { type: "Triathlon", nom: "Triathlon" };
  if (a("STRENGTH", "WEIGHT", "CROSSFIT", "CROSS_FIT", "FUNCTIONAL", "BODYWEIGHT", "CIRCUIT")) return { type: "WeightTraining", nom: "Musculation" };
  if (a("HIIT", "INTERVAL_TRAINING")) return { type: "HighIntensityIntervalTraining", nom: "HIIT" };
  if (a("YOGA")) return { type: "Yoga", nom: "Yoga" };
  if (a("PILATES")) return { type: "Pilates", nom: "Pilates" };
  if (a("ROWING")) return { type: "Rowing", nom: "Aviron" };
  if (a("ELLIPTICAL", "CROSS_TRAINER")) return { type: "Elliptical", nom: "Elliptique" };
  if (a("HIKING", "TREKKING")) return { type: "Hike", nom: "Randonnée" };
  if (a("WALKING", "NORDIC_WALKING")) return { type: "Walk", nom: "Marche" };
  if (a("CROSS_COUNTRY_SKI", "NORDIC_SKI")) return { type: "NordicSki", nom: "Ski de fond" };
  if (a("DOWNHILL_SKI", "ALPINE_SKI")) return { type: "AlpineSki", nom: "Ski alpin" };
  if (a("OTHER", "AEROBIC", "GROUP_EXERCISE")) return { type: "Workout", nom: "Entraînement" };
  return null;
}

/** Charge estimée d'après la durée seule (comme l'import Apple Santé et la saisie manuelle sans effort : intensité moyenne). */
const tssEstime = (minutes: number): number => {
  if (!(minutes > 0)) return 0;
  const i = 0.45 + 0.05 * 5;
  return Math.round((minutes / 60) * i * i * 100);
};

const lireMur = (iso: string): number => Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : `${iso}Z`);

function memeSortie(debut: number, fin: number, autre: SeanceExistante): boolean {
  const d2 = lireMur(autre.start_date_local);
  if (!Number.isFinite(d2)) return false;
  const duree2 = (autre.elapsed_time ?? autre.moving_time ?? 0) * 1000;
  const commun = Math.min(fin, d2 + duree2) - Math.max(debut, d2);
  const courte = Math.min(fin - debut, duree2 || fin - debut);
  return commun > 0 && commun >= courte * 0.5;
}

export interface ResultatSeancesPolar {
  lignes: LigneSeancePolar[];
  doublons: number;
  ignorees: number;
}

/**
 * @param existantes séances déjà en base sur la période (toutes sources) : la même sortie vue par Strava ou Apple Santé n'est pas doublée
 * @param dejaImportes `client_id` Polar déjà écrits (« polar-<id> »)
 */
export function lignesSeancesPolar(exercices: readonly ExercicePolar[], existantes: readonly SeanceExistante[], dejaImportes: ReadonlySet<string> = new Set()): ResultatSeancesPolar {
  const lignes: LigneSeancePolar[] = [];
  let doublons = 0;
  let ignorees = 0;
  const prises: { debut: number; fin: number }[] = [];
  for (const e of [...exercices].sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)))) {
    const sport = sportDepuisPolar(e.sport, e.detailed_sport_info);
    const duree = dureeIso(e.duration);
    const debut = lireMur(String(e.start_time ?? ""));
    if (!sport || duree == null || duree < 180 || duree > 86_400 || !Number.isFinite(debut) || !/^[A-Za-z0-9_-]{1,64}$/.test(String(e.id ?? ""))) {
      ignorees++;
      continue;
    }
    const clientId = `polar-${e.id}`;
    const fin = debut + duree * 1000;
    if (dejaImportes.has(clientId) || existantes.some((x) => memeSortie(debut, fin, x)) || prises.some((p) => Math.min(fin, p.fin) - Math.max(debut, p.debut) > 0)) {
      doublons++;
      continue;
    }
    prises.push({ debut, fin });
    const km = e.distance != null && e.distance > 0 && e.distance <= 5_000_000 ? Math.round(e.distance) / 1000 : null;
    const fc = e.heart_rate?.average != null && e.heart_rate.average >= 30 && e.heart_rate.average <= 250 ? Math.round(e.heart_rate.average) : null;
    const fcMax = e.heart_rate?.maximum != null && e.heart_rate.maximum >= 30 && e.heart_rate.maximum <= 260 ? Math.round(e.heart_rate.maximum) : null;
    const kcal = e.calories != null && e.calories > 0 && e.calories < 20_000 ? Math.round(e.calories) : null;
    lignes.push({
      client_id: clientId,
      source: "polar",
      category: "entrainement",
      name: sport.nom,
      sport: sport.type,
      start_date_local: String(e.start_time).slice(0, 19),
      elapsed_time: duree,
      moving_time: duree,
      distance_km: km,
      avg_heartrate: fc,
      max_heartrate: fcMax,
      calories: kcal,
      has_heartrate: fc != null,
      tss: tssEstime(Math.round(duree / 60)),
    });
  }
  return { lignes, doublons, ignorees };
}
