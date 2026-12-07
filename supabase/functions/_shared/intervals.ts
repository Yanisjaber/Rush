// Intervals.icu : transformation des activités et du bien-être en lignes Rush. Fonctions pures (aucun réseau, aucun Deno) : testées depuis native/tests/sante/intervals.test.ts.
// Le jeton n'est jamais ici : il vit dans Vault (voir jetons.ts).
// Les noms de champs viennent du forum et d'un résumé de la spec d'Intervals.icu (non lue en entier) : lecture défensive, une valeur absente ou hors bornes est ignorée.
// Les activités venues de Strava ne sont PAS lisibles par l'API d'Intervals.icu (objet vide) : on les ignore, Strava les donne déjà directement.

export interface ActiviteIntervals {
  id?: string | number;
  /** Heure du mur, sans fuseau : « 2026-12-01T07:30:00 ». */
  start_date_local?: string;
  type?: string | null;
  name?: string | null;
  moving_time?: number | null;
  elapsed_time?: number | null;
  /** Mètres. */
  distance?: number | null;
  average_heartrate?: number | null;
  max_heartrate?: number | null;
  icu_training_load?: number | null;
  calories?: number | null;
  source?: string | null;
}

export interface SeanceExistante {
  start_date_local: string;
  elapsed_time: number | null;
  moving_time: number | null;
}

export interface LigneSeanceIntervals {
  client_id: string;
  source: "intervals";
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

/** Les types d'Intervals.icu (les mêmes mots que Strava) vers le sport de Rush. null = on ne garde pas. */
const SPORTS: Record<string, { type: string; nom: string }> = {
  Run: { type: "Run", nom: "Course à pied" },
  VirtualRun: { type: "Run", nom: "Course à pied" },
  TrailRun: { type: "TrailRun", nom: "Trail" },
  Ride: { type: "Ride", nom: "Vélo de route" },
  VirtualRide: { type: "VirtualRide", nom: "Vélo virtuel" },
  MountainBikeRide: { type: "MountainBikeRide", nom: "VTT" },
  GravelRide: { type: "GravelRide", nom: "Gravel" },
  EBikeRide: { type: "Ride", nom: "Vélo de route" },
  Swim: { type: "Swim", nom: "Natation" },
  OpenWaterSwim: { type: "Swim", nom: "Natation" },
  Triathlon: { type: "Triathlon", nom: "Triathlon" },
  WeightTraining: { type: "WeightTraining", nom: "Musculation" },
  Crossfit: { type: "WeightTraining", nom: "Musculation" },
  HighIntensityIntervalTraining: { type: "HighIntensityIntervalTraining", nom: "HIIT" },
  Yoga: { type: "Yoga", nom: "Yoga" },
  Pilates: { type: "Pilates", nom: "Pilates" },
  Rowing: { type: "Rowing", nom: "Aviron" },
  Elliptical: { type: "Elliptical", nom: "Elliptique" },
  Hike: { type: "Hike", nom: "Randonnée" },
  Walk: { type: "Walk", nom: "Marche" },
  NordicSki: { type: "NordicSki", nom: "Ski de fond" },
  AlpineSki: { type: "AlpineSki", nom: "Ski alpin" },
  Workout: { type: "Workout", nom: "Entraînement" },
};

export const sportDepuisIntervals = (type?: string | null) => SPORTS[String(type ?? "")] ?? null;

/** Charge estimée d'après la durée seule (comme l'import Apple Santé et Polar : intensité moyenne). */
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

export interface ResultatSeancesIntervals {
  lignes: LigneSeanceIntervals[];
  doublons: number;
  ignorees: number;
}

/**
 * @param existantes séances déjà en base sur la période (toutes sources) : la même sortie vue par Strava, Apple Santé ou Polar n'est pas doublée
 * @param dejaImportes `client_id` Intervals déjà écrits (« intervals-<id> »)
 */
export function lignesSeancesIntervals(activites: readonly ActiviteIntervals[], existantes: readonly SeanceExistante[], dejaImportes: ReadonlySet<string> = new Set()): ResultatSeancesIntervals {
  const lignes: LigneSeanceIntervals[] = [];
  let doublons = 0;
  let ignorees = 0;
  const prises: { debut: number; fin: number }[] = [];
  for (const a of [...(Array.isArray(activites) ? activites : [])].sort((x, y) => String(x?.start_date_local).localeCompare(String(y?.start_date_local)))) {
    const sport = a && String(a.source ?? "").toUpperCase() !== "STRAVA" ? sportDepuisIntervals(a.type) : null;
    const duree = Number(a?.elapsed_time ?? a?.moving_time);
    const dureeMouvement = Number(a?.moving_time ?? a?.elapsed_time);
    const debut = lireMur(String(a?.start_date_local ?? ""));
    const id = String(a?.id ?? "");
    if (!sport || !Number.isFinite(duree) || duree < 180 || duree > 86_400 || !Number.isFinite(debut) || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
      ignorees++;
      continue;
    }
    const clientId = `intervals-${id}`;
    const fin = debut + duree * 1000;
    if (dejaImportes.has(clientId) || existantes.some((x) => memeSortie(debut, fin, x)) || prises.some((p) => Math.min(fin, p.fin) - Math.max(debut, p.debut) > 0)) {
      doublons++;
      continue;
    }
    prises.push({ debut, fin });
    const dist = Number(a.distance);
    const km = a.distance != null && dist > 0 && dist <= 5_000_000 ? Math.round(dist) / 1000 : null;
    const fcMoy = Number(a.average_heartrate);
    const fc = a.average_heartrate != null && fcMoy >= 30 && fcMoy <= 250 ? Math.round(fcMoy) : null;
    const fcMaxV = Number(a.max_heartrate);
    const fcMax = a.max_heartrate != null && fcMaxV >= 30 && fcMaxV <= 260 ? Math.round(fcMaxV) : null;
    const kc = Number(a.calories);
    const kcal = a.calories != null && kc > 0 && kc < 20_000 ? Math.round(kc) : null;
    const charge = Number(a.icu_training_load);
    const nom = String(a.name ?? "").trim().slice(0, 80);
    lignes.push({
      client_id: clientId,
      source: "intervals",
      category: "entrainement",
      name: nom || sport.nom,
      sport: sport.type,
      start_date_local: String(a.start_date_local).slice(0, 19),
      elapsed_time: Math.round(duree),
      moving_time: Math.round(Number.isFinite(dureeMouvement) && dureeMouvement > 0 ? dureeMouvement : duree),
      distance_km: km,
      avg_heartrate: fc,
      max_heartrate: fcMax,
      calories: kcal,
      has_heartrate: fc != null,
      // La charge calculée par Intervals.icu (TSS ou équivalent) si elle existe, sinon une estimation d'après la durée
      tss: a.icu_training_load != null && Number.isFinite(charge) && charge >= 0 && charge <= 1500 ? Math.round(charge) : tssEstime(Math.round(duree / 60)),
    });
  }
  return { lignes, doublons, ignorees };
}

export interface LigneSanteIntervals {
  date: string;
  metric: string;
  value: number;
  source: "intervals";
}

const arrondi1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Le bien-être de /athlete/{id}/wellness (une ligne par jour, `id` = la date) → lignes `health_metrics`.
 * Poids, FC de repos, HRV (RMSSD), sommeil total (sleepSecs en secondes), SpO₂, VO2max. Une valeur absente ou hors bornes est ignorée.
 */
// deno-lint-ignore no-explicit-any
export function lignesBienEtreIntervals(jours: any): LigneSanteIntervals[] {
  const lignes: LigneSanteIntervals[] = [];
  for (const j of Array.isArray(jours) ? jours : []) {
    const date = String(j?.id ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const ajouter = (metric: string, brut: unknown, borne: [number, number], f: (n: number) => number) => {
      if (brut == null || brut === "") return;
      const n = Number(brut);
      if (!Number.isFinite(n)) return;
      const v = f(n);
      if (v >= borne[0] && v <= borne[1]) lignes.push({ date, metric, value: v, source: "intervals" });
    };
    ajouter("poids_kg", j.weight, [20, 400], arrondi1);
    ajouter("fc_repos_bpm", j.restingHR, [25, 130], Math.round);
    ajouter("hrv_nuit_ms", j.hrv, [1, 400], arrondi1);
    ajouter("sommeil_total_min", j.sleepSecs, [1, 1440], (s) => Math.round(s / 60));
    ajouter("spo2_nuit", j.spO2, [70, 100], arrondi1);
    ajouter("vo2max_appareil", j.vo2max, [10, 100], arrondi1);
  }
  return lignes;
}
