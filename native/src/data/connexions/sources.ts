// Le catalogue des sources d'activités et de santé qu'on veut dans Rush (écran Paramètres › Connexions).
// Seules les sources dont le code existe sont « disponibles » : aujourd'hui Strava. Les autres sont « bientôt » tant que leur accès
// n'est pas débloqué chez la marque (voir docs/installation/SOURCES_ACTIVITES.md). Passer une source à `disponible` = écrire sa connexion avant.

export type EtatSource = 'connecte' | 'disponible' | 'bientot';

export type DonneeSource = 'Séances' | 'Parcours' | 'Puissance' | 'FC' | 'Sommeil' | 'Récupération' | 'Muscu' | 'Natation' | 'Nutrition' | 'Plans' | 'Forme' | 'HRV' | 'Poids';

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
  /** Vrai si la marque envoie déjà ses séances vers Strava : l'utilisateur les retrouve dans Rush en connectant Strava. */
  viaStrava?: boolean;
}

export const SOURCES: readonly Source[] = [
  { id: 'strava', nom: 'Strava', initiale: 'S', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Tes sorties arrivent toutes seules, avec leurs puissances et leurs courbes.', branchable: true },
  { id: 'apple', nom: 'Apple Santé', initiale: 'A', apporte: ['Sommeil', 'HRV', 'FC', 'Poids'], phrase: 'Ton sommeil et ta santé, lus depuis ton iPhone et ta montre. Rien n\'est écrit dans Santé.', branchable: true },
  { id: 'garmin', nom: 'Garmin', initiale: 'G', apporte: ['Séances', 'Parcours', 'Sommeil'], phrase: "En attente de l'accès de Garmin. Les nuits déjà importées restent affichées.", branchable: false },
  { id: 'polar', nom: 'Polar', initiale: 'P', apporte: ['Séances', 'FC', 'Parcours'], phrase: 'Tes séances Polar Flow, avec leur fréquence cardiaque. Polar ne donne que les 30 derniers jours.', branchable: true },
  { id: 'wahoo', nom: 'Wahoo', initiale: 'W', apporte: ['Séances', 'Puissance', 'Parcours'], phrase: 'Tes sorties depuis les compteurs et montres Wahoo. Wahoo ne partage que les séances enregistrées par un appareil Wahoo.', branchable: true },
  { id: 'suunto', nom: 'Suunto', initiale: 'Su', apporte: ['Séances', 'Parcours', 'FC'], phrase: 'Séances et parcours des montres Suunto.', branchable: false, viaStrava: true },
  { id: 'coros', nom: 'COROS', initiale: 'C', apporte: ['Séances', 'Parcours', 'FC'], phrase: 'Séances et parcours des montres COROS.', branchable: false, viaStrava: true },
  { id: 'whoop', nom: 'Whoop', initiale: 'Wh', apporte: ['Sommeil', 'Récupération', 'FC'], phrase: 'Sommeil, HRV et fréquence cardiaque de repos mesurés par ton bracelet. Whoop ne donne que les 30 derniers jours.', branchable: true },
  { id: 'oura', nom: 'Oura', initiale: 'O', apporte: ['Sommeil', 'Récupération'], phrase: 'Sommeil et récupération mesurés par ta bague.', branchable: false },
  { id: 'fitbit', nom: 'Fitbit', initiale: 'F', apporte: ['Sommeil', 'FC', 'Séances'], phrase: 'Sommeil, fréquence cardiaque et séances Fitbit.', branchable: false },
  { id: 'health', nom: 'Health Connect', initiale: 'H', apporte: ['Séances', 'FC', 'Sommeil'], phrase: "L'équivalent d'Apple Santé sur Android.", branchable: false },
  { id: 'komoot', nom: 'Komoot', initiale: 'K', apporte: ['Parcours', 'Séances'], phrase: 'Tes parcours et sorties Komoot.', branchable: false, viaStrava: true },
  { id: 'zwift', nom: 'Zwift', initiale: 'Z', apporte: ['Séances', 'Puissance'], phrase: 'Tes séances vélo en salle.', branchable: false, viaStrava: true },
  { id: 'swim', nom: 'Swim.com', initiale: 'Sw', apporte: ['Natation'], phrase: 'Tes séances de natation et leurs longueurs.', branchable: false },
  { id: 'tp', nom: 'TrainingPeaks', initiale: 'Tp', apporte: ['Plans', 'Séances'], phrase: 'Tes plans et tes séances TrainingPeaks.', branchable: false },
  { id: 'inter', nom: 'Intervals.icu', initiale: 'Ic', apporte: ['Séances', 'Forme', 'Poids', 'Sommeil'], phrase: 'Tes séances Intervals.icu (hors Strava), avec poids, FC de repos, HRV et sommeil. Activé dès que Intervals.icu a approuvé Rush.', branchable: false },
  { id: 'hevy', nom: 'Hevy', initiale: 'He', apporte: ['Muscu'], phrase: 'Exercices, séries et charges du carnet Hevy.', branchable: false },
  { id: 'strong', nom: 'Strong', initiale: 'St', apporte: ['Muscu'], phrase: 'Exercices, séries et charges du carnet Strong.', branchable: false },
  { id: 'igpsport', nom: 'iGPSPORT', initiale: 'iG', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Séances et parcours des compteurs iGPSPORT.', branchable: false, viaStrava: true },
  { id: 'bryton', nom: 'Bryton', initiale: 'Br', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Séances et parcours des compteurs Bryton.', branchable: false, viaStrava: true },
  { id: 'hammerhead', nom: 'Hammerhead', initiale: 'Ha', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Séances et parcours des compteurs Hammerhead Karoo.', branchable: false, viaStrava: true },
  { id: 'sigma', nom: 'Sigma', initiale: 'Si', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Séances et parcours des compteurs Sigma.', branchable: false, viaStrava: true },
  { id: 'lezyne', nom: 'Lezyne', initiale: 'Le', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Séances et parcours des compteurs Lezyne.', branchable: false, viaStrava: true },
  { id: 'magene', nom: 'Magene', initiale: 'Ma', apporte: ['Séances', 'Parcours', 'Puissance', 'FC'], phrase: 'Séances et parcours des compteurs Magene.', branchable: false, viaStrava: true },
  { id: 'coospo', nom: 'Coospo', initiale: 'Co', apporte: ['Séances', 'Parcours', 'FC'], phrase: 'Séances des compteurs et capteurs Coospo.', branchable: false },
  { id: 'stages', nom: 'Stages', initiale: 'Sg', apporte: ['Séances', 'Puissance'], phrase: 'Séances et puissance des capteurs Stages.', branchable: false },
  { id: 'stryd', nom: 'Stryd', initiale: 'Sd', apporte: ['Séances', 'Puissance'], phrase: 'Puissance de course mesurée par le capteur Stryd.', branchable: false },
  { id: 'amazfit', nom: 'Amazfit (Zepp)', initiale: 'Zp', apporte: ['Séances', 'Parcours', 'FC', 'Sommeil'], phrase: 'Séances, parcours et sommeil des montres Amazfit, via Zepp.', branchable: false },
  { id: 'huawei', nom: 'Huawei Santé', initiale: 'Hu', apporte: ['Séances', 'Parcours', 'FC', 'Sommeil'], phrase: 'Séances, parcours et sommeil des montres Huawei.', branchable: false },
  { id: 'samsung', nom: 'Samsung Santé', initiale: 'Sa', apporte: ['Séances', 'Parcours', 'FC', 'Sommeil'], phrase: 'Séances, parcours et sommeil des montres Samsung.', branchable: false },
  { id: 'withings', nom: 'Withings', initiale: 'Wi', apporte: ['Poids', 'Sommeil'], phrase: 'Poids, masse grasse, masse musculaire et sommeil de tes balances et montres Withings.', branchable: true },
  { id: 'xiaomi', nom: 'Xiaomi', initiale: 'Xi', apporte: ['Séances', 'FC', 'Sommeil'], phrase: 'Séances et sommeil des bracelets Xiaomi.', branchable: false },
  { id: 'nike', nom: 'Nike Run Club', initiale: 'Nk', apporte: ['Séances', 'Parcours'], phrase: 'Tes courses Nike Run Club.', branchable: false },
  { id: 'adidas', nom: 'Adidas Running', initiale: 'Ad', apporte: ['Séances', 'Parcours'], phrase: 'Tes sorties Adidas Running (Runtastic).', branchable: false },
  { id: 'decathlon', nom: 'Decathlon Coach', initiale: 'De', apporte: ['Séances', 'Parcours'], phrase: 'Tes sorties Decathlon Coach.', branchable: false },
  { id: 'runkeeper', nom: 'Runkeeper', initiale: 'Rk', apporte: ['Séances', 'Parcours'], phrase: 'Tes courses Runkeeper.', branchable: false },
  { id: 'mapmyrun', nom: 'MapMyRun', initiale: 'Mm', apporte: ['Séances', 'Parcours'], phrase: 'Tes sorties MapMyRun.', branchable: false },
  { id: 'ridewithgps', nom: 'Ride with GPS', initiale: 'Rw', apporte: ['Parcours', 'Séances'], phrase: 'Tes parcours et sorties Ride with GPS.', branchable: false },
  { id: 'alltrails', nom: 'AllTrails', initiale: 'At', apporte: ['Parcours', 'Séances'], phrase: 'Tes randonnées et trails AllTrails.', branchable: false },
  { id: 'wikiloc', nom: 'Wikiloc', initiale: 'Wk', apporte: ['Parcours', 'Séances'], phrase: 'Tes parcours Wikiloc.', branchable: false },
  { id: 'relive', nom: 'Relive', initiale: 'Rl', apporte: ['Parcours'], phrase: 'Tes parcours en vidéo Relive.', branchable: false },
  { id: 'runalyze', nom: 'Runalyze', initiale: 'Ra', apporte: ['Séances', 'Forme'], phrase: 'Séances et analyse de forme Runalyze.', branchable: false },
  { id: 'finalsurge', nom: 'Final Surge', initiale: 'Fs', apporte: ['Plans', 'Séances'], phrase: 'Tes plans et séances Final Surge.', branchable: false },
  { id: 'trainerroad', nom: 'TrainerRoad', initiale: 'Tr', apporte: ['Plans', 'Séances', 'Puissance'], phrase: 'Tes séances vélo en salle et ton plan TrainerRoad.', branchable: false },
  { id: 'xert', nom: 'Xert', initiale: 'Xe', apporte: ['Séances', 'Puissance', 'Forme'], phrase: 'Séances et profil de puissance Xert.', branchable: false },
  { id: 'rouvy', nom: 'Rouvy', initiale: 'Ro', apporte: ['Séances', 'Puissance'], phrase: 'Tes séances vélo en salle sur Rouvy.', branchable: false },
  { id: 'mywhoosh', nom: 'MyWhoosh', initiale: 'My', apporte: ['Séances', 'Puissance'], phrase: 'Tes séances vélo en salle sur MyWhoosh.', branchable: false },
  { id: 'peloton', nom: 'Peloton', initiale: 'Pe', apporte: ['Séances', 'FC'], phrase: 'Tes cours Peloton.', branchable: false },
  { id: 'concept2', nom: 'Concept2', initiale: 'C2', apporte: ['Séances'], phrase: "Tes séances d'aviron, de ski-erg et de vélo-erg Concept2.", branchable: false },
  { id: 'form', nom: 'Form', initiale: 'Fo', apporte: ['Natation'], phrase: 'Séances de natation avec les lunettes Form.', branchable: false },
  { id: 'finis', nom: 'Finis', initiale: 'Fi', apporte: ['Natation'], phrase: 'Séances de natation Finis.', branchable: false },
  { id: 'myswimpro', nom: 'MySwimPro', initiale: 'Ms', apporte: ['Natation', 'Plans'], phrase: 'Tes séances et plans de natation MySwimPro.', branchable: false },
  { id: 'fitbod', nom: 'Fitbod', initiale: 'Fb', apporte: ['Muscu'], phrase: 'Exercices, séries et charges Fitbod.', branchable: false },
  { id: 'jefit', nom: 'JEFIT', initiale: 'Je', apporte: ['Muscu'], phrase: 'Exercices, séries et charges JEFIT.', branchable: false },
  { id: 'elitehrv', nom: 'Elite HRV', initiale: 'Eh', apporte: ['Récupération', 'FC'], phrase: 'Variabilité cardiaque et récupération Elite HRV.', branchable: false },
  { id: 'hrv4', nom: 'HRV4Training', initiale: 'Hv', apporte: ['Récupération', 'FC'], phrase: 'Variabilité cardiaque et récupération HRV4Training.', branchable: false },
  { id: 'sleepcycle', nom: 'Sleep Cycle', initiale: 'Sc', apporte: ['Sommeil'], phrase: 'Tes nuits mesurées par Sleep Cycle.', branchable: false },
  { id: 'googlefit', nom: 'Google Fit', initiale: 'Gf', apporte: ['Séances', 'FC', 'Sommeil'], phrase: 'Séances, fréquence cardiaque et sommeil enregistrés dans Google Fit.', branchable: false },
  { id: 'swimmo', nom: 'Swimmo', initiale: 'Sm', apporte: ['Natation'], phrase: 'Tes séances de natation Swimmo.', branchable: false },
  { id: 'hyrox', nom: 'HYROX', initiale: 'Hy', apporte: ['Séances'], phrase: 'Tes résultats de courses HYROX.', branchable: false },
  { id: 'myfitnesspal', nom: 'MyFitnessPal', initiale: 'Mf', apporte: ['Nutrition'], phrase: 'Ce que tu manges, repas par repas, depuis MyFitnessPal.', branchable: false },
  { id: 'yazio', nom: 'Yazio', initiale: 'Ya', apporte: ['Nutrition'], phrase: 'Ce que tu manges, repas par repas, depuis Yazio.', branchable: false },
  { id: 'virtuafood', nom: 'Virtuafood', initiale: 'Vf', apporte: ['Nutrition'], phrase: 'Calories et macros de tes repas depuis Virtuafood (Virtuagym).', branchable: false },
  { id: 'cronometer', nom: 'Cronometer', initiale: 'Cr', apporte: ['Nutrition'], phrase: 'Calories et nutriments depuis Cronometer.', branchable: false },
];

/** Ce qu'une source couvre : une marque peut en avoir plusieurs (Garmin fait de la course, du vélo, de la natation, de la muscu et de la récupération). C'est ce que filtre le bouton à côté de la recherche. */
export type Categorie = 'Course' | 'Vélo' | 'Natation' | 'Muscu' | 'Hybride' | 'Récupération' | 'Nutrition' | 'Plans et analyse';
export const CATEGORIES: readonly Categorie[] = ['Course', 'Vélo', 'Natation', 'Muscu', 'Hybride', 'Récupération', 'Nutrition', 'Plans et analyse'];

const TOUT_SPORT: readonly Categorie[] = ['Course', 'Vélo', 'Natation'];
export const CATEGORIES_SOURCE: Record<string, readonly Categorie[]> = {
  strava: ['Course', 'Vélo', 'Natation', 'Muscu'],
  komoot: ['Course', 'Vélo'],
  ridewithgps: ['Vélo'],
  alltrails: ['Course'],
  wikiloc: ['Course', 'Vélo'],
  relive: ['Course', 'Vélo'],
  hyrox: ['Hybride', 'Course', 'Muscu'],
  nike: ['Course'],
  adidas: ['Course'],
  decathlon: ['Course', 'Vélo'],
  runkeeper: ['Course'],
  mapmyrun: ['Course', 'Vélo'],
  apple: ['Course', 'Vélo', 'Natation', 'Muscu', 'Récupération'],
  garmin: ['Course', 'Vélo', 'Natation', 'Muscu', 'Récupération'],
  polar: ['Course', 'Vélo', 'Natation', 'Muscu', 'Récupération'],
  suunto: TOUT_SPORT,
  coros: TOUT_SPORT,
  amazfit: ['Course', 'Vélo', 'Natation', 'Récupération'],
  huawei: ['Course', 'Vélo', 'Natation', 'Récupération'],
  samsung: ['Course', 'Vélo', 'Natation', 'Récupération'],
  withings: ['Course', 'Récupération'],
  xiaomi: ['Course', 'Récupération'],
  fitbit: ['Course', 'Natation', 'Récupération'],
  health: ['Course', 'Vélo', 'Natation', 'Muscu', 'Récupération'],
  googlefit: ['Course', 'Vélo', 'Récupération'],
  wahoo: ['Vélo', 'Course'],
  igpsport: ['Vélo'],
  bryton: ['Vélo'],
  hammerhead: ['Vélo'],
  sigma: ['Vélo'],
  lezyne: ['Vélo'],
  magene: ['Vélo'],
  coospo: ['Vélo', 'Course'],
  stages: ['Vélo'],
  stryd: ['Course'],
  zwift: ['Vélo', 'Course'],
  rouvy: ['Vélo'],
  mywhoosh: ['Vélo'],
  trainerroad: ['Vélo', 'Plans et analyse'],
  peloton: ['Vélo', 'Course', 'Muscu'],
  concept2: ['Hybride'],
  tp: ['Plans et analyse', 'Course', 'Vélo', 'Natation'],
  inter: ['Plans et analyse', 'Course', 'Vélo', 'Natation'],
  finalsurge: ['Plans et analyse', 'Course', 'Vélo', 'Natation'],
  runalyze: ['Plans et analyse', 'Course'],
  xert: ['Plans et analyse', 'Vélo'],
  swim: ['Natation'],
  form: ['Natation'],
  finis: ['Natation'],
  myswimpro: ['Natation', 'Plans et analyse'],
  swimmo: ['Natation'],
  hevy: ['Muscu'],
  strong: ['Muscu'],
  fitbod: ['Muscu'],
  jefit: ['Muscu'],
  myfitnesspal: ['Nutrition'],
  yazio: ['Nutrition'],
  virtuafood: ['Nutrition'],
  cronometer: ['Nutrition'],
  whoop: ['Récupération'],
  oura: ['Récupération'],
  elitehrv: ['Récupération'],
  hrv4: ['Récupération'],
  sleepcycle: ['Récupération'],
};

export function categoriesDe(id: string): readonly Categorie[] {
  return CATEGORIES_SOURCE[id] ?? [];
}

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

/** Les familles affichées en sections, dans l'ordre. Chaque source est dans une seule famille (un test le vérifie). */
export const FAMILLES: readonly { nom: string; ids: readonly string[] }[] = [
  { nom: 'Plateformes de sport', ids: ['strava', 'komoot', 'ridewithgps', 'alltrails', 'wikiloc', 'relive', 'hyrox', 'nike', 'adidas', 'decathlon', 'runkeeper', 'mapmyrun'] },
  { nom: 'Montres et bracelets', ids: ['apple', 'garmin', 'polar', 'suunto', 'coros', 'amazfit', 'huawei', 'samsung', 'withings', 'xiaomi', 'fitbit', 'health', 'googlefit'] },
  { nom: 'Compteurs et capteurs', ids: ['wahoo', 'igpsport', 'bryton', 'hammerhead', 'sigma', 'lezyne', 'magene', 'coospo', 'stages', 'stryd'] },
  { nom: 'Entraînement en salle', ids: ['zwift', 'rouvy', 'mywhoosh', 'trainerroad', 'peloton', 'concept2'] },
  { nom: 'Plans et analyse', ids: ['tp', 'inter', 'finalsurge', 'runalyze', 'xert'] },
  { nom: 'Natation', ids: ['swim', 'form', 'finis', 'myswimpro', 'swimmo'] },
  { nom: 'Musculation', ids: ['hevy', 'strong', 'fitbod', 'jefit'] },
  { nom: 'Nutrition', ids: ['myfitnesspal', 'yazio', 'virtuafood', 'cronometer'] },
  { nom: 'Sommeil et récupération', ids: ['whoop', 'oura', 'elitehrv', 'hrv4', 'sleepcycle'] },
];

/** Les sources rangées par famille (les familles vides après une recherche disparaissent) ; dans chaque famille : connectées, disponibles, puis bientôt. */
export function sourcesParFamille(connectees: ReadonlySet<string>, recherche = '', filtres: FiltresSources = SANS_FILTRE): { nom: string; items: { source: Source; etat: EtatSource }[] }[] {
  const gardees = sourcesTriees(connectees, recherche).filter((x) => !filtres.categorie || categoriesDe(x.source.id).includes(filtres.categorie));
  return FAMILLES.map((f) => ({ nom: f.nom, items: gardees.filter((x) => f.ids.includes(x.source.id)) })).filter((f) => f.items.length > 0);
}

/** Le filtre du bouton à côté de la recherche : une catégorie, ou null pour toutes (une marque est gardée si elle a cette catégorie parmi les siennes). */
export interface FiltresSources {
  categorie: Categorie | null;
}
export const SANS_FILTRE: FiltresSources = { categorie: null };

/** Combien de filtres sont actifs (0 ou 1) : sert au point du bouton. */
export function nbFiltresActifs(f: FiltresSources): number {
  return f.categorie ? 1 : 0;
}

/** Les sources dans l'ordre d'affichage : connectées d'abord, puis disponibles, puis bientôt ; l'ordre du catalogue sinon. */
export function sourcesTriees(connectees: ReadonlySet<string>, recherche = ''): { source: Source; etat: EtatSource }[] {
  const poids: Record<EtatSource, number> = { connecte: 0, disponible: 1, bientot: 2 };
  return SOURCES.filter((s) => correspond(s, recherche)).map((source, i) => ({ source, etat: etatSource(source, connectees), i }))
    .sort((a, b) => poids[a.etat] - poids[b.etat] || a.i - b.i)
    .map(({ source, etat }) => ({ source, etat }));
}
