// Apple Santé, les mesures « une valeur par jour » (pas, énergie, fréquence cardiaque du jour, température du poignet…) et le découpage de l'historique en années.
// Fonctions pures, sans HealthKit : le module natif (data/acces/apple-sante.ts) fait la lecture, ici on décide quoi lire et comment le transformer en lignes `health_metrics`.

import { jourLocal } from './apple-sante.ts';
import { valeurValide, type LigneMesure } from './sante-catalogue.ts';

/** Ce que HealthKit calcule pour une journée : un total (pas, calories…), ou une moyenne, un minimum, un maximum. */
export type StatJour = 'cumulativeSum' | 'discreteAverage' | 'discreteMin' | 'discreteMax';

export interface MesureJour {
  /** Identifiant HealthKit. */
  id: string;
  /** Unité demandée à HealthKit. */
  unite: string;
  /** Les lignes à écrire : pour chaque statistique demandée, la mesure `health_metrics` qui la reçoit. */
  sorties: readonly { stat: StatJour; metric: string; facteur?: number }[];
}

const Q = (nom: string) => `HKQuantityTypeIdentifier${nom}`;
const total = (nom: string, unite: string, metric: string, facteur?: number): MesureJour => ({ id: Q(nom), unite, sorties: [{ stat: 'cumulativeSum', metric, facteur }] });
const moyenne = (nom: string, unite: string, metric: string, facteur?: number): MesureJour => ({ id: Q(nom), unite, sorties: [{ stat: 'discreteAverage', metric, facteur }] });

/** Les mesures lues jour par jour (HealthKit fait la somme ou la moyenne lui-même et ne compte pas deux fois l'iPhone et la montre). */
export const MESURES_JOUR: readonly MesureJour[] = [
  total('StepCount', 'count', 'pas_jour'),
  total('DistanceWalkingRunning', 'km', 'distance_marche_km'),
  total('FlightsClimbed', 'count', 'etages_jour'),
  total('ActiveEnergyBurned', 'kcal', 'energie_active_kcal'),
  total('BasalEnergyBurned', 'kcal', 'energie_repos_kcal'),
  total('AppleExerciseTime', 'min', 'exercice_min'),
  total('TimeInDaylight', 'min', 'lumiere_jour_min'),
  // La nutrition saisie dans Santé (ou par une app de repas) : mêmes mesures que la saisie à la main
  total('DietaryEnergyConsumed', 'kcal', 'calories_kcal'),
  total('DietaryProtein', 'g', 'proteines_g'),
  total('DietaryWater', 'mL', 'eau_l', 0.001),
  {
    id: Q('HeartRate'),
    unite: 'count/min',
    sorties: [
      { stat: 'discreteAverage', metric: 'fc_moy_jour' },
      { stat: 'discreteMin', metric: 'fc_min_jour' },
      { stat: 'discreteMax', metric: 'fc_max_jour' },
    ],
  },
  moyenne('WalkingHeartRateAverage', 'count/min', 'fc_marche_bpm'),
  { id: Q('HeartRateRecoveryOneMinute'), unite: 'count/min', sorties: [{ stat: 'discreteMax', metric: 'recup_fc_1min' }] },
  moyenne('AppleSleepingWristTemperature', 'degC', 'temp_poignet_c'),
  moyenne('BloodPressureSystolic', 'mmHg', 'tension_sys'),
  moyenne('BloodPressureDiastolic', 'mmHg', 'tension_dia'),
  moyenne('WaistCircumference', 'cm', 'tour_taille_cm'),
  moyenne('LeanBodyMass', 'kg', 'masse_maigre_kg'),
];

/** Les mesures qui font une ligne par jour et par mesure : trop nombreuses pour l'écran d'accueil de la santé, qui ne les charge pas (les écrans qui en ont besoin les demandent). */
export const MESURES_VOLUMINEUSES: readonly string[] = [...new Set(MESURES_JOUR.flatMap((m) => m.sorties.map((s) => s.metric)))].filter((m) => !['tension_sys', 'tension_dia', 'tour_taille_cm', 'calories_kcal', 'proteines_g', 'eau_l'].includes(m));

/** Un jour renvoyé par HealthKit : son début et ce qu'il a calculé. */
export interface JourStatistiques {
  debut: Date;
  cumul?: number;
  moyenne?: number;
  minimum?: number;
  maximum?: number;
}

const valeurDe = (j: JourStatistiques, stat: StatJour): number | undefined =>
  stat === 'cumulativeSum' ? j.cumul : stat === 'discreteAverage' ? j.moyenne : stat === 'discreteMin' ? j.minimum : j.maximum;

/**
 * Les lignes `health_metrics` d'une mesure : une par jour qui a une valeur. Un total à zéro n'est pas écrit (un jour sans pas enregistré n'est pas un jour à 0 pas),
 * une valeur hors des bornes du catalogue non plus.
 */
export function lignesDepuisJours(mesure: MesureJour, jours: readonly JourStatistiques[]): LigneMesure[] {
  const lignes: LigneMesure[] = [];
  for (const j of jours) {
    for (const s of mesure.sorties) {
      const brut = valeurDe(j, s.stat);
      if (brut == null || !Number.isFinite(brut)) continue;
      if (s.stat === 'cumulativeSum' && brut <= 0) continue;
      const v = valeurValide(s.metric, brut * (s.facteur ?? 1));
      if (v != null) lignes.push({ date: jourLocal(j.debut), metric: s.metric, value: v, source: 'apple_sante' });
    }
  }
  return lignes;
}

/** Une tranche d'historique : l'année civile `annee`, plus une marge de chaque côté pour les nuits qui chevauchent le 31 décembre et le 1er janvier. */
export interface Tranche {
  annee: number;
  /** Premier jour gardé (inclus), « AAAA-MM-JJ ». */
  de: string;
  /** Dernier jour gardé (inclus). */
  a: string;
  /** Début de la lecture : 2 jours avant le 1er janvier (la nuit du 1er janvier a commencé la veille). */
  lectureDebut: Date;
  /** Fin de la lecture (exclue) : le lendemain du 31 décembre. */
  lectureFin: Date;
  /** Début et fin (exclue) exacts de l'année, pour les totaux par jour. */
  anneeDebut: Date;
  anneeFin: Date;
}

/** Les tranches annuelles de `premiere` à `derniere` (années comprises), de la plus ancienne à la plus récente. */
export function tranchesAnnuelles(premiere: number, derniere: number): Tranche[] {
  const t: Tranche[] = [];
  for (let annee = premiere; annee <= derniere; annee++) {
    const anneeDebut = new Date(annee, 0, 1);
    const anneeFin = new Date(annee + 1, 0, 1);
    t.push({
      annee,
      de: `${annee}-01-01`,
      a: `${annee}-12-31`,
      lectureDebut: new Date(annee, 0, -1),
      lectureFin: new Date(annee + 1, 0, 2),
      anneeDebut,
      anneeFin,
    });
  }
  return t;
}

/** Ne garde que les lignes de la tranche : une nuit qui se termine l'année suivante appartient à la tranche suivante, qui la lira en entier. */
export function dansTranche<T extends { date: string }>(lignes: readonly T[], t: Pick<Tranche, 'de' | 'a'>): T[] {
  return lignes.filter((l) => l.date >= t.de && l.date <= t.a);
}
