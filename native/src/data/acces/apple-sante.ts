import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { lignesSeancesApple, type EntrainementApple, type SeanceExistante } from '../sante/seances-apple';
import { lignesDepuisApple, type EchantillonMesure, type EchantillonSommeil, type MesuresBrutes } from '../sante/apple-sante';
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
export const TYPES_LUS: readonly string[] = [SOMMEIL, ...Object.values(Q), ENTRAINEMENTS, FC];

const CLE_ACTIF = 'rush.apple-sante.actif';
const CLE_DERNIER = 'rush.apple-sante.dernier';
/** Posé quand tout l'historique du poids a été importé (une seule fois par appareil). */
const CLE_POIDS_HISTORIQUE = 'rush.apple-sante.poids-historique';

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

/** Affiche la fenêtre d'Apple (« Rush voudrait lire… ») puis note que la connexion est demandée. */
export async function connecterAppleSante(): Promise<{ ok: boolean; erreur: string }> {
  const h = charger();
  if (!h || !appleSanteDisponible()) return { ok: false, erreur: "Apple Santé n'est pas disponible sur cet appareil." };
  try {
    await h.requestAuthorization({ toRead: TYPES_LUS });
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

async function lireMesures(h: Lecteur, id: string, unite: string, depuis: Date): Promise<EchantillonMesure[]> {
  try {
    const r = await h.queryQuantitySamples(id, { limit: LIMITE, unit: unite, ascending: true, filter: { date: { startDate: depuis } } });
    return r.map((e) => ({ quantity: e.quantity, startDate: e.startDate, endDate: e.endDate }));
  } catch {
    return []; // un type refusé ou absent ne doit pas bloquer les autres
  }
}

/** Lit Santé sur les N derniers jours. Un type que l'utilisateur n'a pas autorisé revient simplement vide. */
export async function lireApple(jours = 60): Promise<MesuresBrutes | null> {
  const h = charger();
  if (!h || !appleSanteDisponible()) return null;
  // On remonte 1 jour de plus : la première nuit de la fenêtre commence la veille.
  const depuis = new Date(Date.now() - (jours + 1) * 86_400_000);
  let sommeil: EchantillonSommeil[] = [];
  try {
    const r = await h.queryCategorySamples(SOMMEIL, { limit: LIMITE, ascending: true, filter: { date: { startDate: depuis } } });
    sommeil = r.map((e) => ({ value: e.value, startDate: e.startDate, endDate: e.endDate }));
  } catch {
    sommeil = [];
  }
  const [hrv, fcRepos, respiration, spo2, poids, masseGrasse, vo2max] = await Promise.all([
    lireMesures(h, Q.hrv, 'ms', depuis),
    lireMesures(h, Q.fcRepos, 'count/min', depuis),
    lireMesures(h, Q.respiration, 'count/min', depuis),
    lireMesures(h, Q.spo2, '%', depuis),
    lireMesures(h, Q.poids, 'kg', depuis),
    lireMesures(h, Q.masseGrasse, '%', depuis),
    lireMesures(h, Q.vo2max, 'ml/(kg*min)', depuis),
  ]);
  return { sommeil, hrv, fcRepos, respiration, spo2, poids, masseGrasse, vo2max };
}

const enSecondes = (q: { quantity: number; unit: string }): number => (q.unit === 'min' ? q.quantity * 60 : q.unit === 'hr' || q.unit === 'h' ? q.quantity * 3600 : q.quantity);
const enMetres = (q: { quantity: number; unit: string }): number => (q.unit === 'km' ? q.quantity * 1000 : q.unit === 'mi' ? q.quantity * 1609.344 : q.quantity);
const enKcal = (q: { quantity: number; unit: string }): number => (q.unit === 'kJ' ? q.quantity / 4.184 : q.unit === 'J' ? q.quantity / 4184 : q.quantity);

/** Lit les entraînements de Santé sur les N derniers jours (avec la FC moyenne de chacun quand la montre l'a mesurée). */
export async function lireEntrainements(jours = 60): Promise<EntrainementApple[]> {
  const h = charger();
  if (!h || !appleSanteDisponible()) return [];
  try {
    const depuis = new Date(Date.now() - jours * 86_400_000);
    const r = await h.queryWorkoutSamples({ limit: 0, ascending: true, filter: { date: { startDate: depuis } } });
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
async function importerSeances(userId: string, jours: number): Promise<{ ajoutees: number; doublons: number; lus: number; erreur: string }> {
  const entrainements = await lireEntrainements(jours);
  if (entrainements.length === 0) return { ajoutees: 0, doublons: 0, lus: 0, erreur: '' };
  const depuis = new Date(Date.now() - (jours + 2) * 86_400_000).toISOString();
  const r = await sb.from('activities').select('start_date_local,elapsed_time,moving_time,client_id,source').eq('user_id', userId).gte('start_date_local', depuis).limit(5000);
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

/**
 * Importe TOUT l'historique du poids d'Apple Santé (une pesée par jour), une seule fois par appareil : le suivi des watts par kilo a besoin du poids de chaque époque, pas seulement des 60 derniers jours.
 * Relancer remplace les mêmes jours, ne double pas. Si Santé ne renvoie rien (accès refusé, aucune pesée), on ne marque pas « fait » : un prochain import réessaiera.
 */
async function importerHistoriquePoids(userId: string): Promise<void> {
  if ((await SecureStore.getItemAsync(CLE_POIDS_HISTORIQUE)) === '1') return;
  const h = charger();
  if (!h || !appleSanteDisponible()) return;
  const poids = await lireMesures(h, Q.poids, 'kg', new Date('2000-01-01T00:00:00'));
  const lignes = lignesDepuisApple({ poids }).filter((l) => l.metric === 'poids_kg');
  if (!lignes.length) return;
  for (let i = 0; i < lignes.length; i += PAQUET) {
    const lot = lignes.slice(i, i + PAQUET).map((l) => ({ user_id: userId, date: l.date, metric: l.metric, value: l.value, source: 'apple_sante' }));
    const r = await sb.from('health_metrics').upsert(lot, { onConflict: 'user_id,date,metric,source' });
    if (r.error) {
      console.error('[app/apple-sante] historique poids', r.error.code || '');
      return;
    }
  }
  await SecureStore.setItemAsync(CLE_POIDS_HISTORIQUE, '1');
}

/** Importe les N derniers jours : lit Santé, calcule les lignes, les envoie (une ligne par jour, mesure et source : relancer l'import remplace, ne double pas). */
export async function importerAppleSante(userId: string, jours = 60): Promise<{ lignes: number; jours: number; seances: number; doublons: number; erreur: string; lus: string }> {
  const brut = await lireApple(jours);
  if (!brut) return { lignes: 0, jours: 0, seances: 0, doublons: 0, erreur: "Apple Santé n'est pas disponible sur cet appareil.", lus: '' };
  // Ce que Santé a renvoyé, type par type : sert à voir si c'est l'accès (tout à 0) ou la période (quelques types vides).
  const lus = `sommeil ${brut.sommeil?.length ?? 0} · HRV ${brut.hrv?.length ?? 0} · FC repos ${brut.fcRepos?.length ?? 0} · poids ${brut.poids?.length ?? 0} · VO2max ${brut.vo2max?.length ?? 0}`;
  const lignes = lignesDepuisApple(brut);
  const seances = await importerSeances(userId, jours);
  const lusTout = `${lus} · séances ${seances.lus}`;
  if (seances.erreur) return { lignes: 0, jours: 0, seances: seances.ajoutees, doublons: seances.doublons, erreur: seances.erreur, lus: lusTout };
  for (let i = 0; i < lignes.length; i += PAQUET) {
    const lot = lignes.slice(i, i + PAQUET).map((l) => ({ user_id: userId, date: l.date, metric: l.metric, value: l.value, source: 'apple_sante' }));
    const r = await sb.from('health_metrics').upsert(lot, { onConflict: 'user_id,date,metric,source' });
    if (r.error) {
      console.error('[app/apple-sante] import', r.error.code || '');
      return { lignes: i, jours: 0, seances: seances.ajoutees, doublons: seances.doublons, erreur: "Impossible d'enregistrer tes données Santé. Réessaie.", lus: lusTout };
    }
  }
  await importerHistoriquePoids(userId);
  await SecureStore.setItemAsync(CLE_DERNIER, new Date().toISOString());
  return { lignes: lignes.length, jours: new Set(lignes.map((l) => l.date)).size, seances: seances.ajoutees, doublons: seances.doublons, erreur: '', lus: lusTout };
}
