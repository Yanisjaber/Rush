// Wahoo : transformation des séances terminées en lignes `activities` de Rush. Fonctions pures (aucun réseau, aucun Deno) : testées depuis native/tests/sante/wahoo.test.ts.
// Le jeton n'est jamais ici : il vit dans Vault (voir jetons.ts).
// Les noms de champs viennent de la doc publique (cloud-api.wahooligan.com) : lecture défensive, une valeur absente ou hors bornes est ignorée.
// Wahoo renvoie les décimales sous forme de CHAÎNES (« "12.5" ») : on convertit avant de vérifier.
// Wahoo ne partage pas les séances venues d'applications tierces : on ne verra que celles enregistrées par un appareil Wahoo.

export interface ResumeWahoo {
  ascent_accum?: string | number | null;
  calories_accum?: string | number | null;
  /** Mètres. */
  distance_accum?: string | number | null;
  /** Secondes. */
  duration_active_accum?: string | number | null;
  duration_total_accum?: string | number | null;
  heart_rate_avg?: string | number | null;
  power_avg?: string | number | null;
  power_bike_tss_last?: string | number | null;
  time_zone?: string | null;
  manual?: boolean | null;
}

export interface SeanceWahoo {
  id?: string | number;
  /** Début, en ISO avec fuseau (UTC) : « 2026-12-01T06:30:00.000Z ». */
  starts?: string;
  minutes?: number | string | null;
  name?: string | null;
  workout_type_id?: number | null;
  workout_summary?: ResumeWahoo | null;
}

export interface SeanceExistante {
  start_date_local: string;
  elapsed_time: number | null;
  moving_time: number | null;
}

export interface LigneSeanceWahoo {
  client_id: string;
  source: "wahoo";
  category: "entrainement";
  name: string;
  sport: string;
  start_date_local: string;
  elapsed_time: number;
  moving_time: number;
  distance_km: number | null;
  total_elevation_gain: number | null;
  avg_heartrate: number | null;
  avg_watts: number | null;
  calories: number | null;
  has_heartrate: boolean;
  tss: number;
}

/** Les types de Wahoo (`workout_type_id`) vers le sport de Rush. Les types non listés (golf, voile…) ne sont pas gardés. */
const SPORTS: Record<number, { type: string; nom: string }> = {
  0: { type: "Ride", nom: "Vélo de route" },
  1: { type: "Run", nom: "Course à pied" },
  3: { type: "Run", nom: "Course à pied" },
  4: { type: "TrailRun", nom: "Trail" },
  5: { type: "Run", nom: "Course à pied" },
  6: { type: "Walk", nom: "Marche" },
  7: { type: "Walk", nom: "Marche" },
  8: { type: "Walk", nom: "Marche" },
  9: { type: "Hike", nom: "Randonnée" },
  11: { type: "Ride", nom: "Vélo de route" },
  12: { type: "VirtualRide", nom: "Vélo en salle" },
  13: { type: "MountainBikeRide", nom: "VTT" },
  14: { type: "Ride", nom: "Vélo de route" },
  15: { type: "Ride", nom: "Vélo de route" },
  16: { type: "Ride", nom: "Vélo de route" },
  20: { type: "Elliptical", nom: "Elliptique" },
  22: { type: "Rowing", nom: "Aviron" },
  25: { type: "Swim", nom: "Natation" },
  26: { type: "Swim", nom: "Natation" },
  28: { type: "AlpineSki", nom: "Ski alpin" },
  29: { type: "AlpineSki", nom: "Ski alpin" },
  30: { type: "NordicSki", nom: "Ski de fond" },
  39: { type: "Rowing", nom: "Aviron" },
  42: { type: "Workout", nom: "Entraînement" },
  43: { type: "Workout", nom: "Entraînement" },
  44: { type: "Workout", nom: "Entraînement" },
  49: { type: "VirtualRide", nom: "Vélo en salle" },
  56: { type: "Walk", nom: "Marche" },
  61: { type: "VirtualRide", nom: "Vélo en salle" },
  62: { type: "Triathlon", nom: "Multisport" },
  64: { type: "Ride", nom: "Vélo de route" },
  66: { type: "Yoga", nom: "Yoga" },
  67: { type: "Run", nom: "Course à pied" },
  68: { type: "VirtualRide", nom: "Vélo virtuel" },
  70: { type: "Ride", nom: "Vélo de route" },
  71: { type: "Run", nom: "Course à pied" },
};

export const sportDepuisWahoo = (typeId?: number | null) => (typeId == null ? null : SPORTS[Number(typeId)] ?? null);

/** Charge estimée d'après la durée seule (comme l'import Apple Santé, Polar et Intervals : intensité moyenne). */
const tssEstime = (minutes: number): number => {
  if (!(minutes > 0)) return 0;
  const i = 0.45 + 0.05 * 5;
  return Math.round((minutes / 60) * i * i * 100);
};

/** Un nombre venu de Wahoo (souvent une chaîne) ; null si absent ou illisible. */
const nombre = (v: unknown): number | null => {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * L'heure du mur (sans fuseau) d'un instant UTC, dans le fuseau donné par Wahoo (« Europe/Paris »).
 * Fuseau absent ou inconnu : on garde l'heure UTC.
 */
export function heureLocale(isoUtc: string, fuseau?: string | null): string | null {
  const t = Date.parse(isoUtc);
  if (!Number.isFinite(t)) return null;
  let tz = "UTC";
  if (fuseau && /^[A-Za-z_]+(\/[A-Za-z_+-]+){0,2}$/.test(fuseau)) {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: fuseau });
      tz = fuseau;
    } catch (_e) { /* fuseau inconnu : UTC */ }
  }
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date(t)).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}

const lireMur = (iso: string): number => Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : `${iso}Z`);

function memeSortie(debut: number, fin: number, autre: SeanceExistante): boolean {
  const d2 = lireMur(autre.start_date_local);
  if (!Number.isFinite(d2)) return false;
  const duree2 = (autre.elapsed_time ?? autre.moving_time ?? 0) * 1000;
  const commun = Math.min(fin, d2 + duree2) - Math.max(debut, d2);
  const courte = Math.min(fin - debut, duree2 || fin - debut);
  return commun > 0 && commun >= courte * 0.5;
}

export interface ResultatSeancesWahoo {
  lignes: LigneSeanceWahoo[];
  doublons: number;
  ignorees: number;
}

/**
 * @param existantes séances déjà en base sur la période (toutes sources) : la même sortie vue par Strava, Apple Santé ou Polar n'est pas doublée
 * @param dejaImportes `client_id` Wahoo déjà écrits (« wahoo-<id> »)
 */
export function lignesSeancesWahoo(seances: readonly SeanceWahoo[], existantes: readonly SeanceExistante[], dejaImportes: ReadonlySet<string> = new Set()): ResultatSeancesWahoo {
  const lignes: LigneSeanceWahoo[] = [];
  let doublons = 0;
  let ignorees = 0;
  const prises: { debut: number; fin: number }[] = [];
  for (const s of [...(Array.isArray(seances) ? seances : [])].sort((x, y) => String(x?.starts).localeCompare(String(y?.starts)))) {
    const sport = s ? sportDepuisWahoo(s.workout_type_id) : null;
    const r = s?.workout_summary ?? null;
    const total = nombre(r?.duration_total_accum) ?? nombre(r?.duration_active_accum);
    const minutes = nombre(s?.minutes);
    const duree = total != null && total > 0 ? total : minutes != null ? minutes * 60 : NaN;
    const actif = nombre(r?.duration_active_accum);
    const debut = Date.parse(String(s?.starts ?? ""));
    const id = String(s?.id ?? "");
    // Sans résumé (séance planifiée, jamais faite) ou saisie à la main : on ne garde pas
    if (!sport || !r || r.manual === true || !Number.isFinite(duree) || duree < 180 || duree > 86_400 || !Number.isFinite(debut) || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
      ignorees++;
      continue;
    }
    const clientId = `wahoo-${id}`;
    const fin = debut + duree * 1000;
    const local = heureLocale(String(s!.starts), r.time_zone);
    if (!local) {
      ignorees++;
      continue;
    }
    // Les séances déjà en base sont comparées en heure du mur : on convertit notre début de la même façon
    const debutMur = lireMur(local);
    const finMur = debutMur + duree * 1000;
    if (dejaImportes.has(clientId) || existantes.some((x) => memeSortie(debutMur, finMur, x)) || prises.some((p) => Math.min(fin, p.fin) - Math.max(debut, p.debut) > 0)) {
      doublons++;
      continue;
    }
    prises.push({ debut, fin });
    const dist = nombre(r.distance_accum);
    const km = dist != null && dist > 0 && dist <= 5_000_000 ? Math.round(dist) / 1000 : null;
    const montee = nombre(r.ascent_accum);
    const d = montee != null && montee >= 0 && montee <= 20_000 ? Math.round(montee) : null;
    const fcMoy = nombre(r.heart_rate_avg);
    const fc = fcMoy != null && fcMoy >= 30 && fcMoy <= 250 ? Math.round(fcMoy) : null;
    const pu = nombre(r.power_avg);
    const watts = pu != null && pu > 0 && pu <= 2500 ? Math.round(pu) : null;
    const kc = nombre(r.calories_accum);
    const kcal = kc != null && kc > 0 && kc < 20_000 ? Math.round(kc) : null;
    const charge = nombre(r.power_bike_tss_last);
    const nom = String(s!.name ?? "").trim().slice(0, 80);
    lignes.push({
      client_id: clientId,
      source: "wahoo",
      category: "entrainement",
      name: nom || sport.nom,
      sport: sport.type,
      start_date_local: local,
      elapsed_time: Math.round(duree),
      moving_time: Math.round(actif != null && actif > 0 && actif <= duree ? actif : duree),
      distance_km: km,
      total_elevation_gain: d,
      avg_heartrate: fc,
      avg_watts: watts,
      calories: kcal,
      has_heartrate: fc != null,
      // Le TSS calculé par Wahoo (vélo avec capteur de puissance) s'il existe, sinon une estimation d'après la durée
      tss: charge != null && charge > 0 && charge <= 1500 ? Math.round(charge) : tssEstime(Math.round(duree / 60)),
    });
  }
  return { lignes, doublons, ignorees };
}
