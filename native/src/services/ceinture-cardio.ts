import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import type { BleManager, Device, Subscription } from 'react-native-ble-plx';
import { lireMesureFc, octetsDepuisBase64 } from '@/data/sports/enregistrement-activite';
import { ajouterMesure } from '@/stores/enregistrement-activite';

// La ceinture cardio en Bluetooth (service standard « Heart Rate », 0x180D, mesure 0x2A37) : Polar, Garmin HRM, Wahoo, Coospo… la plupart des ceintures et des montres
// en mode diffusion. On cherche les appareils proches, on en choisit un, et chaque battement par minute reçu part dans l'activité en cours.
// La librairie est native : elle n'existe pas dans Expo Go, ni sur le simulateur. On la charge à la demande et une panne devient « indisponible », jamais un plantage.
const SERVICE_FC = '180D';
const MESURE_FC = '2A37';
const CLE_DERNIERE = 'rush-ceinture-derniere'; // seulement l'identifiant Bluetooth de l'appareil, rien de secret

export type EtatCeinture = 'aucune' | 'recherche' | 'connexion' | 'connectee' | 'bluetooth-eteint' | 'refusee' | 'indisponible';
export interface AppareilFc {
  id: string;
  nom: string;
}
interface Etat {
  etat: EtatCeinture;
  appareil: AppareilFc | null;
  trouves: AppareilFc[];
  /** La dernière valeur reçue (affichée même quand on ne enregistre pas, pour vérifier que la ceinture marche). */
  bpm: number | null;
}

let s: Etat = { etat: 'aucune', appareil: null, trouves: [], bpm: null };
const ecouteurs = new Set<() => void>();
const changer = (suite: Partial<Etat>) => {
  s = { ...s, ...suite };
  ecouteurs.forEach((f) => f());
};
const abonner = (f: () => void) => {
  ecouteurs.add(f);
  return () => {
    ecouteurs.delete(f);
  };
};
export const useCeinture = (): Etat => useSyncExternalStore(abonner, () => s, () => s);
export const lireCeinture = (): Etat => s;

let gestionnaire: BleManager | null = null;
let abonnement: Subscription | null = null;
let deconnexion: Subscription | null = null;
let voulue = false; // l'utilisateur veut la ceinture : on se reconnecte si elle décroche

function manager(): BleManager | null {
  if (gestionnaire) return gestionnaire;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { BleManager: Classe } = require('react-native-ble-plx') as typeof import('react-native-ble-plx');
    gestionnaire = new Classe();
    return gestionnaire;
  } catch {
    changer({ etat: 'indisponible' });
    return null;
  }
}

/** Attend que le Bluetooth soit allumé (et autorisé) : renvoie l'état final. */
async function pret(m: BleManager): Promise<'ok' | 'bluetooth-eteint' | 'refusee'> {
  const etat = await m.state();
  if (etat === 'PoweredOn') return 'ok';
  if (etat === 'Unauthorized') return 'refusee';
  if (etat === 'PoweredOff') return 'bluetooth-eteint';
  return new Promise((resolve) => {
    const sub = m.onStateChange((e) => {
      if (e === 'PoweredOn') {
        sub.remove();
        resolve('ok');
      } else if (e === 'Unauthorized') {
        sub.remove();
        resolve('refusee');
      } else if (e === 'PoweredOff') {
        sub.remove();
        resolve('bluetooth-eteint');
      }
    }, true);
  });
}

/** Cherche les ceintures proches (pendant `secondes` secondes) ; la liste se remplit dans `trouves`. */
export async function chercherCeintures(secondes = 12): Promise<void> {
  const m = manager();
  if (!m) return;
  const p = await pret(m);
  if (p !== 'ok') return changer({ etat: p });
  changer({ etat: 'recherche', trouves: [] });
  m.startDeviceScan([SERVICE_FC], { allowDuplicates: false }, (erreur, d) => {
    if (erreur) {
      m.stopDeviceScan();
      changer({ etat: s.appareil ? 'connectee' : 'aucune' });
      return;
    }
    if (!d || s.trouves.some((t) => t.id === d.id)) return;
    changer({ trouves: [...s.trouves, { id: d.id, nom: (d.name ?? d.localName ?? 'Ceinture cardio').slice(0, 40) }] });
  });
  setTimeout(() => {
    m.stopDeviceScan();
    if (s.etat === 'recherche') changer({ etat: s.appareil ? 'connectee' : 'aucune' });
  }, secondes * 1000);
}

export function arreterRecherche(): void {
  gestionnaire?.stopDeviceScan();
  if (s.etat === 'recherche') changer({ etat: s.appareil ? 'connectee' : 'aucune' });
}

// La séance de muscu n'a pas de points GPS : on garde seulement la moyenne et le maximum de la FC pendant la séance (écrits à la fin).
let cumul: { n: number; somme: number; max: number } | null = null;
/** Commence à cumuler la FC (séance de muscu avec « Cardio Bluetooth » activé). */
export const commencerCumulFc = (): void => {
  cumul = { n: 0, somme: 0, max: 0 };
};
/** Moyenne et maximum de la FC depuis `commencerCumulFc` (null sans mesure). */
export const lireCumulFc = (): { moyenne: number; max: number } | null => (cumul && cumul.n > 0 ? { moyenne: Math.round(cumul.somme / cumul.n), max: cumul.max } : null);
export const finirCumulFc = (): void => {
  cumul = null;
};

function ecouter(m: BleManager, d: Device) {
  abonnement?.remove();
  abonnement = m.monitorCharacteristicForDevice(d.id, SERVICE_FC, MESURE_FC, (erreur, c) => {
    if (erreur || !c?.value) return;
    const bpm = lireMesureFc(octetsDepuisBase64(c.value));
    if (bpm == null) return;
    changer({ bpm });
    ajouterMesure(bpm);
    if (cumul) {
      cumul.n += 1;
      cumul.somme += bpm;
      cumul.max = Math.max(cumul.max, bpm);
    }
  });
}

/** Se connecte à une ceinture trouvée et commence à recevoir les battements. */
export async function connecterCeinture(a: AppareilFc): Promise<boolean> {
  const m = manager();
  if (!m) return false;
  m.stopDeviceScan();
  voulue = true;
  changer({ etat: 'connexion', appareil: a });
  try {
    const d = await m.connectToDevice(a.id, { timeout: 10_000 });
    await d.discoverAllServicesAndCharacteristics();
    ecouter(m, d);
    deconnexion?.remove();
    deconnexion = m.onDeviceDisconnected(a.id, () => {
      changer({ etat: 'aucune', bpm: null });
      if (voulue) setTimeout(() => void connecterCeinture(a), 2000); // elle a décroché : on retente doucement
    });
    changer({ etat: 'connectee', appareil: a });
    SecureStore.setItemAsync(CLE_DERNIERE, JSON.stringify(a)).catch(() => {});
    return true;
  } catch {
    changer({ etat: 'aucune', appareil: null, bpm: null });
    return false;
  }
}

/** Reconnecte la dernière ceinture utilisée (au démarrage d'une activité), sans rien demander : silencieux si elle n'est pas là. */
export async function reconnecterDerniere(): Promise<void> {
  if (s.etat === 'connectee' || s.etat === 'connexion') return;
  try {
    const brut = await SecureStore.getItemAsync(CLE_DERNIERE);
    const a = brut ? (JSON.parse(brut) as Partial<AppareilFc>) : null;
    if (a && typeof a.id === 'string' && typeof a.nom === 'string') await connecterCeinture({ id: a.id, nom: a.nom.slice(0, 40) });
  } catch {
    // pas de dernière ceinture
  }
}

/** Coupe la ceinture (fin de l'activité) : plus d'écoute, plus de reconnexion. */
export async function deconnecterCeinture(): Promise<void> {
  voulue = false;
  abonnement?.remove();
  abonnement = null;
  deconnexion?.remove();
  deconnexion = null;
  const id = s.appareil?.id;
  gestionnaire?.stopDeviceScan();
  changer({ etat: 'aucune', appareil: null, trouves: [], bpm: null });
  if (id && gestionnaire) await gestionnaire.cancelDeviceConnection(id).catch(() => {});
}
