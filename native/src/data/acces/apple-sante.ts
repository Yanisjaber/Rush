import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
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
  queryCategorySamples(id: string, options: { limit: number; filter?: { date?: { startDate?: Date; endDate?: Date } }; ascending?: boolean }): Promise<readonly { value: number; startDate: Date; endDate: Date }[]>;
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
export const TYPES_LUS: readonly string[] = [SOMMEIL, ...Object.values(Q)];

const CLE_ACTIF = 'rush.apple-sante.actif';
const CLE_DERNIER = 'rush.apple-sante.dernier';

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

const PAQUET = 400;

/** Importe les N derniers jours : lit Santé, calcule les lignes, les envoie (une ligne par jour, mesure et source : relancer l'import remplace, ne double pas). */
export async function importerAppleSante(userId: string, jours = 60): Promise<{ lignes: number; jours: number; erreur: string; lus: string }> {
  const brut = await lireApple(jours);
  if (!brut) return { lignes: 0, jours: 0, erreur: "Apple Santé n'est pas disponible sur cet appareil.", lus: '' };
  // Ce que Santé a renvoyé, type par type : sert à voir si c'est l'accès (tout à 0) ou la période (quelques types vides).
  const lus = `sommeil ${brut.sommeil?.length ?? 0} · HRV ${brut.hrv?.length ?? 0} · FC repos ${brut.fcRepos?.length ?? 0} · poids ${brut.poids?.length ?? 0} · VO2max ${brut.vo2max?.length ?? 0}`;
  const lignes = lignesDepuisApple(brut);
  for (let i = 0; i < lignes.length; i += PAQUET) {
    const lot = lignes.slice(i, i + PAQUET).map((l) => ({ user_id: userId, date: l.date, metric: l.metric, value: l.value, source: 'apple_sante' }));
    const r = await sb.from('health_metrics').upsert(lot, { onConflict: 'user_id,date,metric,source' });
    if (r.error) {
      console.error('[app/apple-sante] import', r.error.code || '');
      return { lignes: i, jours: 0, erreur: "Impossible d'enregistrer tes données Santé. Réessaie.", lus };
    }
  }
  await SecureStore.setItemAsync(CLE_DERNIER, new Date().toISOString());
  return { lignes: lignes.length, jours: new Set(lignes.map((l) => l.date)).size, erreur: '', lus };
}
