import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { lignesSeancesApple, type EntrainementApple, type SeanceExistante } from '../sante/seances-apple';
import { jourLocal, lignesDepuisApple, type EchantillonMesure, type EchantillonSommeil, type MesuresBrutes } from '../sante/apple-sante';
import { dansTranche, lignesDepuisJours, MESURES_JOUR, tranchesAnnuelles, type JourStatistiques, type MesureJour, type Tranche } from '../sante/apple-jours';
import type { LigneMesure } from '../sante/sante-catalogue';
import { sb } from './supabase';

// Apple Santé (HealthKit) : lire le téléphone, puis écrire les lignes dans `health_metrics` (source « apple_sante »).
// Lecture seule : l'app n'écrit jamais dans Santé. Le module natif (@kingstinct/react-native-healthkit) n'existe que dans une app recompilée
// après son ajout, et seulement sur iPhone : partout ailleurs (Android, Expo Go, simulateur sans le module), tout répond « indisponible » sans planter.

/** Ce que la bibliothèque sait faire, réduit à ce qu'on utilise (évite de dépendre de ses types très stricts). */
interface Lecteur {
  isHealthDataAvailable(): boolean | Promise<boolean>;
  requestAuthorization(demande: { toRead: readonly string[] }): Promise<boolean>;
  queryQuantitySamples(id: string, options: { limit: number; unit?: string; filter?: { date?: { startDate?: Date; endDate?: Date } }; ascending?: boolean }): Promise<readonly { quantity: number; startDate: Date; endDate: Date }[]>;
  queryWorkoutSamples(options: { limit: number; filter?: { date?: { startDate?: Date; endDate?: Date } }; ascending?: boolean }): Promise<readonly EntrainementBrut[]>;
  queryCategorySamples(id: string, options: { limit: number; filter?: { date?: { startDate?: Date; endDate?: Date } }; ascending?: boolean }): Promise<readonly { value: number; startDate: Date; endDate: Date }[]>;
  /** Une statistique par jour (HealthKit additionne ou moyenne lui-même, sans compter deux fois l'iPhone et la montre). */
  queryStatisticsCollectionForQuantity(
    id: string,
    statistiques: readonly string[],
    ancre: Date,
    intervalle: { day?: number },
    options?: { filter?: { date?: { startDate?: Date; endDate?: Date } }; unit?: string },
  ): Promise<readonly { startDate?: Date; sumQuantity?: { quantity: number }; averageQuantity?: { quantity: number }; minimumQuantity?: { quantity: number }; maximumQuantity?: { quantity: number } }[]>;
}

/** Un entraînement tel que la bibliothèque le rend (seuls les champs utilisés). */
interface EntrainementBrut {
  uuid?: string;
  workoutActivityType: number;
  startDate: Date;
  endDate: Date;
  duration?: { quantity: number; unit: string };
  totalDistance?: { quantity: number; unit: string };
  totalEnergyBurned?: { quantity: number; unit: string };
  getStatistic?(type: string, unite?: string): Promise<{ averageQuantity?: { quantity: number } } | undefined>;
}

function charger(): Lecteur | null {
  if (Platform.OS !== 'ios') return null;
  try {
    return require('@kingstinct/react-native-healthkit') as Lecteur;
  } catch {
    return null;
  }
}

const SOMMEIL = 'HKCategoryTypeIdentifierSleepAnalysis';
const Q = {
  hrv: 'HKQuantityTypeIdentifierHeartRateVariabilitySDNN',
  fcRepos: 'HKQuantityTypeIdentifierRestingHeartRate',
  respiration: 'HKQuantityTypeIdentifierRespiratoryRate',
  spo2: 'HKQuantityTypeIdentifierOxygenSaturation',
  poids: 'HKQuantityTypeIdentifierBodyMass',
  masseGrasse: 'HKQuantityTypeIdentifierBodyFatPercentage',
  vo2max: 'HKQuantityTypeIdentifierVO2Max',
} as const;
/** Les types qu'on demande à lire : exactement ceux de la liste ci-dessus, rien d'autre. */
const ENTRAINEMENTS = 'HKWorkoutTypeIdentifier';
const FC = 'HKQuantityTypeIdentifierHeartRate';
/** Les types de base (sommeil, corps, entraînements) : ils suffisent si une version d'iOS ne connaît pas l'un des types plus récents. */
const TYPES_BASE: readonly string[] = [SOMMEIL, ...Object.values(Q), ENTRAINEMENTS, FC];
export const TYPES_LUS: readonly string[] = [...new Set([...TYPES_BASE, ...MESURES_JOUR.map((m) => m.id)])];

const CLE_ACTIF = 'rush.apple-sante.actif';
const CLE_DERNIER = 'rush.apple-sante.dernier';
/** La dernière année entièrement importée dans l'historique (l'import repart de l'année suivante s'il a été interrompu). */
const CLE_HISTORIQUE = 'rush.apple-sante.historique-annee';

/** Vrai si l'app peut parler à Santé (iPhone avec le module natif). */
export function appleSanteDisponible(): boolean {
  const h = charger();
  if (!h) return false;
  try {
    return h.isHealthDataAvailable() === true;
  } catch {
    return false;
  }
}

export interface EtatAppleSante {
  /** L'utilisateur a demandé la connexion dans l'app (iOS ne dit jamais si une lecture est refusée : c'est une règle de confidentialité d'Apple). */
  actif: boolean;
  /** Dernier import réussi (ISO), ou null. */
  dernierImport: string | null;
}

export async function lireEtatAppleSante(): Promise<EtatAppleSante> {
  const [actif, dernier] = await Promise.all([SecureStore.getItemAsync(CLE_ACTIF), SecureStore.getItemAsync(CLE_DERNIER)]);
  return { actif: actif === '1', dernierImport: dernier || null };
}

/** Demande l'accès à tous les types ; si cette version d'iOS en refuse un (type trop récent), on se rabat sur les types de base. Les types déjà accordés ne redemandent rien. */
async function demanderAcces(h: Lecteur): Promise<void> {
  try {
    await h.requestAuthorization({ toRead: TYPES_LUS });
  } catch {
    await h.requestAuthorization({ toRead: TYPES_BASE });
  }
}

/** Affiche la fenêtre d'Apple (« Rush voudrait lire… ») puis note que la connexion est demandée. */
export async function connecterAppleSante(): Promise<{ ok: boolean; erreur: string }> {
  const h = charger();
  if (!h || !appleSanteDisponible()) return { ok: false, erreur: "Apple Santé n'est pas disponible sur cet appareil." };
  try {
    await demanderAcces(h);
    await SecureStore.setItemAsync(CLE_ACTIF, '1');
    return { ok: true, erreur: '' };
  } catch (e) {
    console.error('[app/apple-sante] autorisation', e instanceof Error ? e.name : '');
    return { ok: false, erreur: "Apple Santé n'a pas répondu. Réessaie." };
  }
}

/** « Déconnecter » : Apple ne permet pas de retirer l'accès depuis l'app. On arrête de lire ; le retrait se fait dans Réglages › Santé. */
export async function deconnecterAppleSante(): Promise<void> {
  await SecureStore.deleteItemAsync(CLE_ACTIF);
}

const LIMITE = 0; // ≤ 0 = tous les échantillons de la fenêtre
const JOUR_MS = 86_400_000;

/** Une fenêtre de dates à lire (la fin est exclue ; sans fin, jusqu'à maintenant). */
interface Fenetre {
  debut: Date;
  fin?: Date;
}

const filtre = (f: Fenetre) => ({ date: { startDate: f.debut, ...(f.fin ? { endDate: f.fin } : {}) } });
const minuit = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());

async function lireMesures(h: Lecteur, id: string, unite: string, f: Fenetre): Promise<EchantillonMesure[]> {
  try {
    const r = await h.queryQuantitySamples(id, { limit: LIMITE, unit: unite, ascending: true, filter: filtre(f) });
    return r.map((e) => ({ quantity: e.quantity, startDate: e.startDate, endDate: e.endDate }));
  } catch {
    return []; // un type refusé ou absent ne doit pas bloquer les autres
  }
}

/** Lit Santé sur une fenêtre. Un type que l'utilisateur n'a pas autorisé revient simplement vide. */
async function lireApple(h: Lecteur, f: Fenetre): Promise<MesuresBrutes> {
  let sommeil: EchantillonSommeil[] = [];
  try {
    const r = await h.queryCategorySamples(SOMMEIL, { limit: LIMITE, ascending: true, filter: filtre(f) });
    sommeil = r.map((e) => ({ value: e.value, startDate: e.startDate, endDate: e.endDate }));
  } catch {
    sommeil = [];
  }
  const [hrv, fcRepos, respiration, spo2, poids, masseGrasse, vo2max] = await Promise.all([
    lireMesures(h, Q.hrv, 'ms', f),
    lireMesures(h, Q.fcRepos, 'count/min', f),
    lireMesures(h, Q.respiration, 'count/min', f),
    lireMesures(h, Q.spo2, '%', f),
    lireMesures(h, Q.poids, 'kg', f),
    lireMesures(h, Q.masseGrasse, '%', f),
    lireMesures(h, Q.vo2max, 'ml/(kg*min)', f),
  ]);
  return { sommeil, hrv, fcRepos, respiration, spo2, poids, masseGrasse, vo2max };
}

const STATISTIQUES = ['cumulativeSum', 'discreteAverage', 'discreteMin', 'discreteMax'] as const;

/** Les lignes « une valeur par jour » (pas, énergie, FC du jour…) d'une fenêtre : HealthKit calcule lui-même la somme ou la moyenne de chaque jour. */
async function lireJours(h: Lecteur, f: Fenetre): Promise<LigneMesure[]> {
  const lignes: LigneMesure[] = [];
  const ancre = minuit(f.debut);
  for (const m of MESURES_JOUR) {
    try {
      const demandees = STATISTIQUES.filter((st) => m.sorties.some((x) => x.stat === st));
      const r = await h.queryStatisticsCollectionForQuantity(m.id, demandees, ancre, { day: 1 }, { filter: filtre(f), unit: m.unite });
      const jours: JourStatistiques[] = r
        .filter((x) => x.startDate)
        .map((x) => ({ debut: x.startDate as Date, cumul: x.sumQuantity?.quantity, moyenne: x.averageQuantity?.quantity, minimum: x.minimumQuantity?.quantity, maximum: x.maximumQuantity?.quantity }));
      lignes.push(...lignesDepuisJours(m, jours));
    } catch {
      // un type refusé, absent ou trop récent pour cet iOS : on passe au suivant
    }
  }
  return lignes;
}

const enSecondes = (q: { quantity: number; unit: string }): number => (q.unit === 'min' ? q.quantity * 60 : q.unit === 'hr' || q.unit === 'h' ? q.quantity * 3600 : q.quantity);
const enMetres = (q: { quantity: number; unit: string }): number => (q.unit === 'km' ? q.quantity * 1000 : q.unit === 'mi' ? q.quantity * 1609.344 : q.quantity);
const enKcal = (q: { quantity: number; unit: string }): number => (q.unit === 'kJ' ? q.quantity / 4.184 : q.unit === 'J' ? q.quantity / 4184 : q.quantity);

/** Lit les entraînements de Santé d'une fenêtre (avec la FC moyenne de chacun quand la montre l'a mesurée). */
async function lireEntrainements(h: Lecteur, f: Fenetre): Promise<EntrainementApple[]> {
  try {
    const r = await h.queryWorkoutSamples({ limit: 0, ascending: true, filter: filtre(f) });
    const sortie: EntrainementApple[] = [];
    for (const w of r) {
      let fc: number | null = null;
      try {
        const st = await w.getStatistic?.(FC, 'count/min');
        fc = st?.averageQuantity?.quantity ?? null;
      } catch {
        fc = null;
      }
      sortie.push({
        uuid: String(w.uuid ?? `${w.startDate.getTime()}-${w.workoutActivityType}`),
        type: w.workoutActivityType,
        debut: w.startDate,
        fin: w.endDate,
        dureeSec: w.duration ? enSecondes(w.duration) : (w.endDate.getTime() - w.startDate.getTime()) / 1000,
        distanceM: w.totalDistance ? enMetres(w.totalDistance) : null,
        energieKcal: w.totalEnergyBurned ? enKcal(w.totalEnergyBurned) : null,
        fcMoyenne: fc,
      });
    }
    return sortie;
  } catch {
    return []; // entraînements refusés ou absents : le reste de l'import continue
  }
}

/** Ajoute les séances Apple absentes de Rush : jamais une sortie déjà là (Strava, saisie, import), jamais deux fois la même. */
async function importerSeances(h: Lecteur, userId: string, f: Fenetre): Promise<{ ajoutees: number; doublons: number; lus: number; erreur: string }> {
  const entrainements = await lireEntrainements(h, f);
  if (entrainements.length === 0) return { ajoutees: 0, doublons: 0, lus: 0, erreur: '' };
  // On compare avec les sorties déjà dans Rush, à 2 jours près de chaque côté (fuseaux, séance à cheval sur minuit)
  const de = new Date(f.debut.getTime() - 2 * JOUR_MS).toISOString();
  const a = new Date((f.fin ?? new Date()).getTime() + 2 * JOUR_MS).toISOString();
  const r = await sb.from('activities').select('start_date_local,elapsed_time,moving_time,client_id,source').eq('user_id', userId).gte('start_date_local', de).lte('start_date_local', a).limit(5000);
  if (r.error) {
    console.error('[app/apple-sante] lecture séances', r.error.code || '');
    return { ajoutees: 0, doublons: 0, lus: entrainements.length, erreur: "Impossible de comparer avec tes séances. Réessaie." };
  }
  const existantes = (r.data ?? []) as (SeanceExistante & { client_id: string | null; source: string | null })[];
  const dejaImportes = new Set(existantes.filter((x) => x.source === 'apple_sante' && x.client_id).map((x) => x.client_id as string));
  const { lignes, doublons } = lignesSeancesApple(entrainements, existantes, dejaImportes);
  for (let i = 0; i < lignes.length; i += 100) {
    const lot = lignes.slice(i, i + 100).map((l) => ({ ...l, user_id: userId }));
    const w = await sb.from('activities').insert(lot);
    // 23505 : l'index unique a refusé une séance déjà écrite entre-temps (autre appareil) : rien de grave
    if (w.error && w.error.code !== '23505') {
      console.error('[app/apple-sante] écriture séances', w.error.code || '');
      return { ajoutees: i, doublons, lus: entrainements.length, erreur: "Impossible d'enregistrer tes séances Apple. Réessaie." };
    }
  }
  return { ajoutees: lignes.length, doublons, lus: entrainements.length, erreur: '' };
}

const PAQUET = 400;

/** Écrit des lignes dans `health_metrics` (une ligne par jour, mesure et source : relancer remplace, ne double pas). Renvoie false si Supabase refuse. */
async function ecrireLignes(userId: string, lignes: readonly LigneMesure[]): Promise<boolean> {
  for (let i = 0; i < lignes.length; i += PAQUET) {
    const lot = lignes.slice(i, i + PAQUET).map((l) => ({ user_id: userId, date: l.date, metric: l.metric, value: l.value, source: 'apple_sante' }));
    const r = await sb.from('health_metrics').upsert(lot, { onConflict: 'user_id,date,metric,source' });
    if (r.error) {
      console.error('[app/apple-sante] import', r.error.code || '');
      return false;
    }
  }
  return true;
}

export interface BilanImport {
  lignes: number;
  jours: number;
  seances: number;
  doublons: number;
  erreur: string;
  lus: string;
}

/** Lit et écrit une fenêtre : la santé du corps et de la nuit, les totaux du jour, les entraînements. `garder` écarte les lignes hors de la tranche (une nuit à cheval sur deux années). */
async function importerFenetre(h: Lecteur, userId: string, f: Fenetre, garder?: Pick<Tranche, 'de' | 'a'>): Promise<BilanImport> {
  const brut = await lireApple(h, f);
  // Ce que Santé a renvoyé, type par type : sert à voir si c'est l'accès (tout à 0) ou la période (quelques types vides).
  const lus = `sommeil ${brut.sommeil?.length ?? 0} · HRV ${brut.hrv?.length ?? 0} · FC repos ${brut.fcRepos?.length ?? 0} · poids ${brut.poids?.length ?? 0} · VO2max ${brut.vo2max?.length ?? 0}`;
  let lignes = [...lignesDepuisApple(brut), ...(await lireJours(h, f))];
  if (garder) lignes = dansTranche(lignes, garder);
  const seances = await importerSeances(h, userId, f);
  const lusTout = `${lus} · séances ${seances.lus}`;
  if (seances.erreur) return { lignes: 0, jours: 0, seances: seances.ajoutees, doublons: seances.doublons, erreur: seances.erreur, lus: lusTout };
  if (!(await ecrireLignes(userId, lignes))) return { lignes: 0, jours: 0, seances: seances.ajoutees, doublons: seances.doublons, erreur: "Impossible d'enregistrer tes données Santé. Réessaie.", lus: lusTout };
  return { lignes: lignes.length, jours: new Set(lignes.map((l) => l.date)).size, seances: seances.ajoutees, doublons: seances.doublons, erreur: '', lus: lusTout };
}

/** Importe les N derniers jours (la synchro de tous les jours). Relancer remplace, ne double pas. */
export async function importerAppleSante(userId: string, jours = 60): Promise<BilanImport> {
  const h = charger();
  if (!h || !appleSanteDisponible()) return { lignes: 0, jours: 0, seances: 0, doublons: 0, erreur: "Apple Santé n'est pas disponible sur cet appareil.", lus: '' };
  // On remonte 1 jour de plus : la première nuit de la fenêtre commence la veille.
  const r = await importerFenetre(h, userId, { debut: new Date(Date.now() - (jours + 1) * JOUR_MS) });
  if (!r.erreur) await SecureStore.setItemAsync(CLE_DERNIER, new Date().toISOString());
  return r;
}

/** L'année de la donnée la plus ancienne de Santé (2000 au plus tôt : la base refuse les dates plus anciennes), ou null si Santé est vide. */
async function premiereAnnee(h: Lecteur): Promise<number | null> {
  let premiere = Infinity;
  const noter = (d: Date | undefined) => {
    if (d && Number.isFinite(d.getTime())) premiere = Math.min(premiere, d.getFullYear());
  };
  const plusAncien = { limit: 1, ascending: true } as const;
  for (const id of [Q.poids, Q.fcRepos, Q.hrv, FC, 'HKQuantityTypeIdentifierStepCount']) {
    try {
      noter((await h.queryQuantitySamples(id, plusAncien))[0]?.startDate);
    } catch {
      // type absent ou refusé
    }
  }
  try {
    noter((await h.queryCategorySamples(SOMMEIL, plusAncien))[0]?.startDate);
  } catch {
    // idem
  }
  try {
    noter((await h.queryWorkoutSamples(plusAncien))[0]?.startDate);
  } catch {
    // idem
  }
  return Number.isFinite(premiere) ? Math.max(2000, premiere) : null;
}

export interface ProgresHistorique {
  /** L'année en cours de lecture. */
  annee: number;
  /** Années terminées et années au total. */
  faites: number;
  total: number;
}

export interface BilanHistorique {
  lignes: number;
  seances: number;
  doublons: number;
  annees: number;
  erreur: string;
}

/** Vrai si tout l'historique a déjà été importé sur cet appareil. */
export async function historiqueAppleFait(): Promise<boolean> {
  const derniere = Number(await SecureStore.getItemAsync(CLE_HISTORIQUE));
  return Number.isFinite(derniere) && derniere >= new Date().getFullYear() - 1;
}

/**
 * Importe TOUT l'historique d'Apple Santé, année par année, de la plus ancienne à la plus récente : sommeil, mesures du corps, totaux de chaque jour, entraînements.
 * Une année à la fois pour ne jamais garder des centaines de milliers d'échantillons en mémoire. Si l'import est interrompu, il repart de l'année suivante
 * (`depuisLeDebut` : tout relire). Relancer ne double rien : une ligne par jour, mesure et source, et les entraînements déjà là sont reconnus.
 */
export async function importerHistoriqueApple(userId: string, onProgres?: (p: ProgresHistorique) => void, depuisLeDebut = false): Promise<BilanHistorique> {
  const h = charger();
  const vide: BilanHistorique = { lignes: 0, seances: 0, doublons: 0, annees: 0, erreur: '' };
  if (!h || !appleSanteDisponible()) return { ...vide, erreur: "Apple Santé n'est pas disponible sur cet appareil." };
  try {
    await demanderAcces(h); // les types ajoutés depuis la connexion demandent leur accord, une seule fois
  } catch {
    return { ...vide, erreur: "Apple Santé n'a pas répondu. Réessaie." };
  }
  const premiere = await premiereAnnee(h);
  if (premiere == null) return vide;
  const cetteAnnee = new Date().getFullYear();
  const reprise = depuisLeDebut ? 0 : Number(await SecureStore.getItemAsync(CLE_HISTORIQUE)) || 0;
  const tranches = tranchesAnnuelles(Math.max(premiere, reprise + 1), cetteAnnee);
  const bilan = { ...vide };
  for (let i = 0; i < tranches.length; i++) {
    const t = tranches[i];
    onProgres?.({ annee: t.annee, faites: i, total: tranches.length });
    // La lecture déborde d'un jour de chaque côté (nuits à cheval sur le 31 décembre), les lignes sont ensuite recoupées à l'année.
    const r = await importerFenetre(h, userId, { debut: t.lectureDebut, fin: t.lectureFin }, t);
    if (r.erreur) return { ...bilan, erreur: r.erreur };
    bilan.lignes += r.lignes;
    bilan.seances += r.seances;
    bilan.doublons += r.doublons;
    bilan.annees += 1;
    if (t.annee < cetteAnnee) await SecureStore.setItemAsync(CLE_HISTORIQUE, String(t.annee));
  }
  onProgres?.({ annee: cetteAnnee, faites: tranches.length, total: tranches.length });
  await SecureStore.setItemAsync(CLE_HISTORIQUE, String(cetteAnnee));
  await SecureStore.setItemAsync(CLE_DERNIER, new Date().toISOString());
  return bilan;
}
