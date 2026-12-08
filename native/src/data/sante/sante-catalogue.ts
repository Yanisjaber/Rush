// Le catalogue des mesures de santé : pour chaque mesure, son nom, son unité, ses bornes et la façon de la lire.
// Les lignes vivent dans la table `health_metrics` (compte, date, mesure, valeur, source) : ajouter une mesure ici ne demande aucun changement de base.
// Fonctions pures, sans réseau. Les bornes servent à refuser une faute de frappe (un poids de 700 kg) avant même d'écrire en base.

export type FamilleMesure = 'ressenti' | 'evenement' | 'corps' | 'nutrition' | 'cycle' | 'appareil' | 'test';
export type TypeMesure = 'echelle' | 'case' | 'nombre' | 'choix';
export type SensMesure = 'haut_mieux' | 'bas_mieux' | 'neutre';

export interface DefMesure {
  cle: string;
  nom: string;
  famille: FamilleMesure;
  type: TypeMesure;
  unite?: string;
  min: number;
  max: number;
  /** Précision de la saisie (0,1 kg ; 1 pour une échelle…). */
  pas: number;
  /** haut_mieux : une valeur haute est bonne ; bas_mieux : une valeur basse est bonne ; neutre : pas de jugement. */
  sens: SensMesure;
  /** Libellés d'une échelle ou d'un choix, de la valeur la plus basse à la plus haute. */
  libelles?: string[];
  aide?: string;
  /** Donnée particulièrement sensible : jamais affichée ailleurs que dans l'écran qui la saisit. */
  sensible?: boolean;
}

export const FAMILLES: Record<FamilleMesure, string> = {
  ressenti: 'Ressenti du matin',
  evenement: 'Événements',
  corps: 'Corps',
  nutrition: 'Nutrition',
  cycle: 'Cycle',
  appareil: "Mesures d'appareils",
  test: 'Tests physiques',
};

const test = (cle: string, nom: string, unite: string, min: number, max: number, pas: number, sens: SensMesure): DefMesure => ({ cle, nom, famille: 'test', type: 'nombre', unite, min, max, pas, sens });
const appareil = (cle: string, nom: string, unite: string, min: number, max: number, pas: number, sens: SensMesure): DefMesure => ({ cle, nom, famille: 'appareil', type: 'nombre', unite, min, max, pas, sens });
const echelle = (cle: string, nom: string, sens: SensMesure, libelles: string[], aide: string): DefMesure => ({ cle, nom, famille: 'ressenti', type: 'echelle', min: 1, max: 5, pas: 1, sens, libelles, aide });

export const MESURES: Record<string, DefMesure> = Object.fromEntries(
  (
    [
      // Ressenti du matin : cinq questions de 1 à 5 (dans l'esprit de l'indice de Hooper)
      echelle('ressenti_fatigue', 'Fatigue', 'bas_mieux', ['Frais', 'Plutôt frais', 'Moyen', 'Fatigué', 'Épuisé'], 'Comment te sens-tu ce matin ?'),
      echelle('ressenti_courbatures', 'Courbatures', 'bas_mieux', ['Aucune', 'Légères', 'Moyennes', 'Fortes', 'Très fortes'], 'Tes muscles, ce matin.'),
      echelle('ressenti_humeur', 'Humeur', 'haut_mieux', ['Mauvaise', 'Basse', 'Correcte', 'Bonne', 'Excellente'], 'Ton humeur au réveil.'),
      echelle('ressenti_motivation', 'Motivation', 'haut_mieux', ['Nulle', 'Faible', 'Moyenne', 'Bonne', 'Très forte'], "L'envie de t'entraîner."),
      echelle('ressenti_stress', 'Stress de la vie', 'bas_mieux', ['Serein', 'Plutôt calme', 'Moyen', 'Tendu', 'Très stressé'], 'Travail, études, famille… hors entraînement.'),

      // Événements : une case à cocher (alcool : un nombre de verres)
      { cle: 'evt_malade', nom: 'Malade', famille: 'evenement', type: 'case', min: 0, max: 1, pas: 1, sens: 'bas_mieux', aide: 'Rhume, fièvre, gastro… Plafonne ton état de forme.' },
      { cle: 'evt_blesse', nom: 'Blessé', famille: 'evenement', type: 'case', min: 0, max: 1, pas: 1, sens: 'bas_mieux', aide: 'Une blessure ou une douleur qui te gêne.' },
      { cle: 'evt_voyage', nom: 'Voyage ou décalage horaire', famille: 'evenement', type: 'case', min: 0, max: 1, pas: 1, sens: 'bas_mieux', aide: 'Peut fausser tes mesures de la nuit.' },
      { cle: 'alcool_verres', nom: "Alcool d'hier", famille: 'evenement', type: 'nombre', unite: 'verres', min: 0, max: 30, pas: 1, sens: 'bas_mieux', aide: "Abaisse la HRV et le sommeil de la nuit." },

      // Corps : des tendances lentes, hors du calcul du jour
      { cle: 'poids_kg', nom: 'Poids', famille: 'corps', type: 'nombre', unite: 'kg', min: 20, max: 400, pas: 0.1, sens: 'neutre', aide: 'Le matin, à jeun, après être passé aux toilettes.' },
      { cle: 'masse_grasse_pct', nom: 'Masse grasse', famille: 'corps', type: 'nombre', unite: '%', min: 2, max: 70, pas: 0.1, sens: 'neutre' },
      { cle: 'masse_musculaire_kg', nom: 'Masse musculaire', famille: 'corps', type: 'nombre', unite: 'kg', min: 5, max: 150, pas: 0.1, sens: 'neutre' },
      { cle: 'tour_taille_cm', nom: 'Tour de taille', famille: 'corps', type: 'nombre', unite: 'cm', min: 40, max: 200, pas: 0.5, sens: 'neutre', aide: 'Au niveau du nombril, ventre relâché.' },
      { cle: 'tension_sys', nom: 'Tension systolique', famille: 'corps', type: 'nombre', unite: 'mmHg', min: 60, max: 260, pas: 1, sens: 'neutre', aide: 'Le premier chiffre (le plus haut).' },
      { cle: 'tension_dia', nom: 'Tension diastolique', famille: 'corps', type: 'nombre', unite: 'mmHg', min: 30, max: 160, pas: 1, sens: 'neutre', aide: 'Le second chiffre (le plus bas).' },

      // Nutrition
      { cle: 'calories_kcal', nom: 'Calories', famille: 'nutrition', type: 'nombre', unite: 'kcal', min: 0, max: 15000, pas: 1, sens: 'neutre', aide: 'Ce que tu as mangé hier.' },
      { cle: 'proteines_g', nom: 'Protéines', famille: 'nutrition', type: 'nombre', unite: 'g', min: 0, max: 600, pas: 1, sens: 'neutre' },
      { cle: 'eau_l', nom: 'Eau', famille: 'nutrition', type: 'nombre', unite: 'L', min: 0, max: 15, pas: 0.1, sens: 'neutre' },

      // Cycle (optionnel, sensible)
      { cle: 'cycle_phase', nom: 'Phase du cycle', famille: 'cycle', type: 'choix', min: 1, max: 4, pas: 1, sens: 'neutre', libelles: ['Règles', 'Folliculaire', 'Ovulation', 'Lutéale'], sensible: true },

      // Mesures d'appareils (importées plus tard : Apple Santé, Whoop, Garmin)
      { cle: 'resp_nuit', nom: 'Fréquence respiratoire de nuit', famille: 'appareil', type: 'nombre', unite: 'resp/min', min: 4, max: 40, pas: 0.1, sens: 'bas_mieux' },
      { cle: 'temp_cutanee_ecart', nom: 'Température cutanée (écart)', famille: 'appareil', type: 'nombre', unite: '°C', min: -5, max: 5, pas: 0.1, sens: 'neutre' },
      { cle: 'spo2_nuit', nom: 'SpO₂ de nuit', famille: 'appareil', type: 'nombre', unite: '%', min: 70, max: 100, pas: 0.1, sens: 'haut_mieux' },
      // Importées d'Apple Santé : la nuit (jour du réveil), en minutes ; l'heure de coucher et de réveil en minutes depuis minuit
      { cle: 'sommeil_total_min', nom: 'Sommeil de la nuit', famille: 'appareil', type: 'nombre', unite: 'min', min: 0, max: 1440, pas: 1, sens: 'haut_mieux' },
      { cle: 'sommeil_profond_min', nom: 'Sommeil profond', famille: 'appareil', type: 'nombre', unite: 'min', min: 0, max: 1440, pas: 1, sens: 'haut_mieux' },
      { cle: 'sommeil_rem_min', nom: 'Sommeil paradoxal (REM)', famille: 'appareil', type: 'nombre', unite: 'min', min: 0, max: 1440, pas: 1, sens: 'haut_mieux' },
      { cle: 'sommeil_leger_min', nom: 'Sommeil léger', famille: 'appareil', type: 'nombre', unite: 'min', min: 0, max: 1440, pas: 1, sens: 'neutre' },
      { cle: 'sommeil_eveil_min', nom: 'Éveil pendant la nuit', famille: 'appareil', type: 'nombre', unite: 'min', min: 0, max: 1440, pas: 1, sens: 'bas_mieux' },
      { cle: 'sommeil_debut_min', nom: 'Heure du coucher', famille: 'appareil', type: 'nombre', unite: 'min', min: 0, max: 1439, pas: 1, sens: 'neutre' },
      { cle: 'sommeil_fin_min', nom: 'Heure du réveil', famille: 'appareil', type: 'nombre', unite: 'min', min: 0, max: 1439, pas: 1, sens: 'neutre' },
      { cle: 'hrv_nuit_ms', nom: 'HRV de nuit (SDNN)', famille: 'appareil', type: 'nombre', unite: 'ms', min: 1, max: 400, pas: 0.1, sens: 'haut_mieux', aide: "Apple mesure la SDNN, pas la RMSSD des autres montres : les deux ne se comparent pas." },
      { cle: 'fc_repos_bpm', nom: 'FC de repos', famille: 'appareil', type: 'nombre', unite: 'bpm', min: 25, max: 130, pas: 1, sens: 'bas_mieux' },
      { cle: 'vo2max_appareil', nom: 'VO2max estimée par la montre', famille: 'appareil', type: 'nombre', unite: 'ml/kg/min', min: 10, max: 100, pas: 0.1, sens: 'haut_mieux' },
      // Importées d'Apple Santé, une valeur par jour (voir data/sante/apple-jours.ts)
      appareil('pas_jour', 'Pas', 'pas', 0, 200000, 1, 'haut_mieux'),
      appareil('distance_marche_km', 'Distance à pied (marche et course)', 'km', 0, 300, 0.01, 'haut_mieux'),
      appareil('etages_jour', 'Étages montés', 'étages', 0, 2000, 1, 'haut_mieux'),
      appareil('energie_active_kcal', 'Énergie active', 'kcal', 0, 20000, 1, 'haut_mieux'),
      appareil('energie_repos_kcal', 'Énergie au repos', 'kcal', 0, 10000, 1, 'neutre'),
      appareil('exercice_min', "Minutes d'exercice", 'min', 0, 1440, 1, 'haut_mieux'),
      appareil('lumiere_jour_min', 'Temps à la lumière du jour', 'min', 0, 1440, 1, 'haut_mieux'),
      appareil('fc_moy_jour', 'FC moyenne du jour', 'bpm', 25, 220, 1, 'neutre'),
      appareil('fc_min_jour', 'FC minimale du jour', 'bpm', 20, 200, 1, 'bas_mieux'),
      appareil('fc_max_jour', 'FC maximale du jour', 'bpm', 40, 260, 1, 'neutre'),
      appareil('fc_marche_bpm', 'FC moyenne en marchant', 'bpm', 40, 220, 1, 'bas_mieux'),
      appareil('recup_fc_1min', 'Récupération cardiaque à 1 min', 'bpm', 0, 120, 1, 'haut_mieux'),
      appareil('temp_poignet_c', 'Température du poignet pendant le sommeil', '°C', 20, 45, 0.01, 'neutre'),
      appareil('masse_maigre_kg', 'Masse maigre', 'kg', 5, 150, 0.1, 'neutre'),

      // Tests physiques (page Profil › évaluation) : une valeur par test, datée ; la plus récente compte
      test('test_vo2max', 'VO2max (labo ou montre)', 'ml/kg/min', 20, 100, 0.1, 'haut_mieux'),
      // VO2max saisie dans le profil : on garde chaque changement avec sa date, pour voir l'évolution
      test('vo2max_course', 'VO2max course (profil)', 'ml/kg/min', 20, 95, 0.1, 'haut_mieux'),
      test('vo2max_velo', 'VO2max vélo (profil)', 'ml/kg/min', 20, 95, 0.1, 'haut_mieux'),
      test('test_recup_fc', 'Récupération cardiaque 1 min', 'bpm', 0, 100, 1, 'haut_mieux'),
      test('test_sv1_pct', 'Seuil ventilatoire 1', '% VO2max', 30, 100, 1, 'haut_mieux'),
      test('test_sv2_pct', 'Seuil ventilatoire 2', '% VO2max', 40, 100, 1, 'haut_mieux'),
      test('test_sprint30_s', 'Sprint 30 m', 's', 3, 15, 0.01, 'bas_mieux'),
      test('test_nat100_s', '100 m nage libre', 's', 40, 400, 0.1, 'bas_mieux'),
      test('test_cmj_cm', 'Saut vertical (CMJ)', 'cm', 5, 120, 1, 'haut_mieux'),
      test('test_saut_long_cm', 'Saut en longueur sans élan', 'cm', 30, 400, 1, 'haut_mieux'),
      test('test_rm_squat_kg', 'Squat 1RM', 'kg', 5, 500, 0.5, 'haut_mieux'),
      test('test_rm_dc_kg', 'Développé couché 1RM', 'kg', 5, 400, 0.5, 'haut_mieux'),
      test('test_rm_sdt_kg', 'Soulevé de terre 1RM', 'kg', 5, 500, 0.5, 'haut_mieux'),
      test('test_rm_dm_kg', 'Développé militaire 1RM', 'kg', 5, 250, 0.5, 'haut_mieux'),
      test('test_tractions', 'Tractions max', 'rép.', 0, 150, 1, 'haut_mieux'),
      test('test_pompes', 'Pompes max', 'rép.', 0, 300, 1, 'haut_mieux'),
      test('test_prehension_kg', 'Force de préhension', 'kg', 5, 150, 0.5, 'haut_mieux'),
      test('test_gainage_s', 'Gainage', 's', 0, 7200, 1, 'haut_mieux'),
      test('test_squats_1min', 'Squats en 1 min', 'rép.', 0, 120, 1, 'haut_mieux'),
    ] as DefMesure[]
  ).map((m) => [m.cle, m]),
);

export const defMesure = (cle: string): DefMesure | null => (Object.hasOwn(MESURES, cle) ? MESURES[cle] : null);

/** Les mesures d'une famille, dans l'ordre du catalogue. */
export const mesuresDe = (famille: FamilleMesure): DefMesure[] => Object.values(MESURES).filter((m) => m.famille === famille);

/**
 * Une valeur saisie, nettoyée : un nombre fini dans les bornes de la mesure, arrondi à son pas (entier pour une échelle, une case ou un choix).
 * Renvoie null si la mesure est inconnue ou la valeur hors bornes : on refuse plutôt que de corriger.
 */
export function valeurValide(cle: string, brut: unknown): number | null {
  const def = defMesure(cle);
  if (!def || brut === '' || brut == null || typeof brut === 'boolean') return null;
  const n = typeof brut === 'number' ? brut : Number(String(brut).replace(',', '.').trim());
  if (!Number.isFinite(n) || n < def.min || n > def.max) return null;
  const arrondi = Math.round(n / def.pas) * def.pas;
  return Math.round(arrondi * 1000) / 1000;
}

// --- Les sources et leur priorité --------------------------------------------------------------------------------------------

/** Les sources connues de la table. Quand deux sources donnent la même mesure le même jour, la première de cette liste l'emporte (ta saisie avant l'appareil). */
export const PRIORITE_SOURCES = ['manual', 'apple_sante', 'withings', 'whoop', 'intervals', 'garmin', 'strava'] as const;
export type SourceMesure = (typeof PRIORITE_SOURCES)[number];

export interface LigneMesure {
  date: string;
  metric: string;
  value: number;
  source: string;
}

/** Les mesures retenues, par jour : { '2026-10-20': { poids_kg: 72.4, ressenti_fatigue: 2 } }. */
export type MesuresParJour = Record<string, Record<string, number>>;

/** Résout les lignes de la base : une seule valeur par jour et par mesure (la source la plus prioritaire), et seulement les mesures valides du catalogue. */
export function resoudreMesures(lignes: LigneMesure[] | null | undefined): MesuresParJour {
  const choisies = new Map<string, { rang: number; valeur: number }>();
  for (const l of lignes || []) {
    const rang = (PRIORITE_SOURCES as readonly string[]).indexOf(l.source);
    const valeur = valeurValide(l.metric, l.value);
    if (rang < 0 || valeur == null || !/^\d{4}-\d{2}-\d{2}$/.test(String(l.date))) continue;
    const cle = `${l.date}|${l.metric}`;
    const deja = choisies.get(cle);
    if (!deja || rang < deja.rang) choisies.set(cle, { rang, valeur });
  }
  const sortie: MesuresParJour = {};
  for (const [cle, { valeur }] of choisies) {
    const [date, metric] = cle.split('|');
    (sortie[date] ??= {})[metric] = valeur;
  }
  return sortie;
}

/**
 * Les lignes après une saisie à la main : la saisie du jour remplace l'ancienne (même jour, même mesure, source « manual »), `null` l'efface.
 * Les valeurs venues d'appareils ne sont jamais touchées. Renvoie une nouvelle liste ; une valeur hors bornes laisse la liste inchangée.
 */
export function remplacerSaisie(lignes: LigneMesure[], date: string, metric: string, brut: number | null): LigneMesure[] {
  const sans = lignes.filter((l) => !(l.date === date && l.metric === metric && l.source === 'manual'));
  if (brut == null) return sans;
  const value = valeurValide(metric, brut);
  return value == null ? lignes : [...sans, { date, metric, value, source: 'manual' }];
}
