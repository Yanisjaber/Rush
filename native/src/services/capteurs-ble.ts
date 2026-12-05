import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import type { BleManager, Device, Subscription } from 'react-native-ble-plx';
import {
  cadenceManivelle, lireMesureCourse, lireMesureCsc, lireMesureFc, lireMesurePuissance, octetsDepuisBase64, type Manivelle,
} from '@/data/sports/enregistrement-activite';
import { ajouterCadence, ajouterMesure, ajouterWatts } from '@/stores/enregistrement-activite';

// Les capteurs Bluetooth d'une activité : ceinture cardio, capteur de puissance (pédales, manivelle, moyeu), capteur de cadence / vitesse, capteur de pied (course).
// Tous parlent des services standards du Bluetooth : Heart Rate (0x180D), Cycling Power (0x1818), Cycling Speed and Cadence (0x1816), Running Speed and Cadence (0x1814).
// On cherche les appareils proches, on en relie autant qu'on veut (une ceinture ET un capteur de puissance, par exemple), et chaque mesure part dans l'activité en cours.
// La librairie est native : elle n'existe pas dans Expo Go ni sur le simulateur. On la charge à la demande et une panne devient « indisponible », jamais un plantage.
export type TypeCapteur = 'fc' | 'puissance' | 'cadence' | 'course';

const SERVICES: Record<TypeCapteur, { service: string; mesure: string; nom: string }> = {
  fc: { service: '180D', mesure: '2A37', nom: 'Ceinture cardio' },
  puissance: { service: '1818', mesure: '2A63', nom: 'Capteur de puissance' },
  cadence: { service: '1816', mesure: '2A5B', nom: 'Capteur de cadence' },
  course: { service: '1814', mesure: '2A53', nom: 'Capteur de pied' },
};
const ORDRE: TypeCapteur[] = ['fc', 'puissance', 'cadence', 'course'];
export const NOMS_TYPES: Record<TypeCapteur, string> = { fc: 'Ceinture cardio', puissance: 'Puissance', cadence: 'Cadence', course: 'Capteur de pied' };
const CLE_DERNIERS = 'rush-capteurs-derniers'; // seulement les identifiants Bluetooth des appareils, rien de secret

export type EtatBle = 'pret' | 'recherche' | 'bluetooth-eteint' | 'refuse' | 'indisponible';
export interface Capteur {
  id: string;
  nom: string;
  /** Tout ce que cet appareil sait mesurer (un capteur de pédales donne la puissance et la cadence). */
  types: TypeCapteur[];
}
interface Etat {
  etat: EtatBle;
  /** Les appareils trouvés par la recherche. */
  trouves: Capteur[];
  /** Les appareils reliés, et celui en cours de connexion. */
  connectes: Capteur[];
  connexion: string | null;
  /** Les dernières valeurs reçues (null : rien reçu). */
  bpm: number | null;
  watts: number | null;
  cadence: number | null;
}

let s: Etat = { etat: 'pret', trouves: [], connectes: [], connexion: null, bpm: null, watts: null, cadence: null };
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
export const useCapteurs = (): Etat => useSyncExternalStore(abonner, () => s, () => s);
export const lireCapteurs = (): Etat => s;
/** Une ceinture cardio est-elle reliée ? */
export const ceintureReliee = (e: Etat): boolean => e.connectes.some((c) => c.types.includes('fc'));

let gestionnaire: BleManager | null = null;
const abonnements = new Map<string, Subscription[]>();
const deconnexions = new Map<string, Subscription>();
const voulus = new Set<string>(); // appareils que l'utilisateur veut garder : on se reconnecte s'ils décrochent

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
async function pret(m: BleManager): Promise<'ok' | 'bluetooth-eteint' | 'refuse'> {
  const etat = await m.state();
  if (etat === 'PoweredOn') return 'ok';
  if (etat === 'Unauthorized') return 'refuse';
  if (etat === 'PoweredOff') return 'bluetooth-eteint';
  return new Promise((resolve) => {
    const sub = m.onStateChange((e) => {
      if (e === 'PoweredOn' || e === 'Unauthorized' || e === 'PoweredOff') {
        sub.remove();
        resolve(e === 'PoweredOn' ? 'ok' : e === 'Unauthorized' ? 'refuse' : 'bluetooth-eteint');
      }
    }, true);
  });
}

/** Les types qu'annonce un appareil, d'après les services de sa publicité Bluetooth (identifiants longs : 0000180d-0000-1000-8000-…). */
function typesAnnonces(d: Device): TypeCapteur[] {
  const ids = (d.serviceUUIDs ?? []).map((u) => u.toLowerCase());
  return ORDRE.filter((t) => ids.some((u) => u.startsWith(`0000${SERVICES[t].service.toLowerCase()}-`) || u === SERVICES[t].service.toLowerCase()));
}

/** Cherche les capteurs proches (pendant `secondes` secondes) ; la liste se remplit dans `trouves`. `types` limite la recherche (la muscu ne veut que la ceinture). */
export async function chercherCapteurs(types: TypeCapteur[] = ORDRE, secondes = 12): Promise<void> {
  const m = manager();
  if (!m) return;
  const p = await pret(m);
  if (p !== 'ok') return changer({ etat: p });
  changer({ etat: 'recherche', trouves: [] });
  m.startDeviceScan(types.map((t) => SERVICES[t].service), { allowDuplicates: false }, (erreur, d) => {
    if (erreur) {
      m.stopDeviceScan();
      changer({ etat: 'pret' });
      return;
    }
    if (!d || s.trouves.some((t) => t.id === d.id) || s.connectes.some((c) => c.id === d.id)) return;
    const annonces = typesAnnonces(d).filter((t) => types.includes(t));
    const nom = (d.name ?? d.localName ?? NOMS_TYPES[annonces[0] ?? 'fc']).slice(0, 40);
    changer({ trouves: [...s.trouves, { id: d.id, nom, types: annonces.length ? annonces : types.slice(0, 1) }] });
  });
  setTimeout(() => {
    m.stopDeviceScan();
    if (s.etat === 'recherche') changer({ etat: 'pret' });
  }, secondes * 1000);
}

export function arreterRecherche(): void {
  gestionnaire?.stopDeviceScan();
  if (s.etat === 'recherche') changer({ etat: 'pret' });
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

/** Écoute chaque service de mesure que l'appareil expose : une valeur reçue part dans l'activité. */
function ecouter(m: BleManager, d: Device, types: TypeCapteur[]): TypeCapteur[] {
  const subs: Subscription[] = [];
  const reconnus: TypeCapteur[] = [];
  let derniereManivelle: Manivelle | null = null; // pour calculer la cadence entre deux mesures
  const cadenceDepuis = (man: Manivelle | null) => {
    if (!man) return;
    if (derniereManivelle) {
      const rpm = cadenceManivelle(derniereManivelle, man);
      // Plus de tour depuis la dernière mesure : le cycliste ne pédale plus, la cadence tombe à 0
      const valeur = rpm ?? (man.tours === derniereManivelle.tours ? 0 : null);
      if (valeur != null) {
        changer({ cadence: valeur });
        ajouterCadence(valeur);
      }
    }
    derniereManivelle = man;
  };
  for (const type of types) {
    const { service, mesure } = SERVICES[type];
    subs.push(
      m.monitorCharacteristicForDevice(d.id, service, mesure, (erreur, c) => {
        if (erreur || !c?.value) return;
        const octets = octetsDepuisBase64(c.value);
        if (type === 'fc') {
          const bpm = lireMesureFc(octets);
          if (bpm == null) return;
          changer({ bpm });
          ajouterMesure(bpm);
          if (cumul) {
            cumul.n += 1;
            cumul.somme += bpm;
            cumul.max = Math.max(cumul.max, bpm);
          }
        } else if (type === 'puissance') {
          const r = lireMesurePuissance(octets);
          if (!r) return;
          changer({ watts: r.watts });
          ajouterWatts(r.watts);
          cadenceDepuis(r.manivelle);
        } else if (type === 'cadence') {
          cadenceDepuis(lireMesureCsc(octets)?.manivelle ?? null);
        } else {
          const pas = lireMesureCourse(octets);
          if (pas == null) return;
          changer({ cadence: pas });
          ajouterCadence(pas);
        }
      }),
    );
    reconnus.push(type);
  }
  abonnements.set(d.id, subs);
  return reconnus;
}

/** Les services de mesure qu'expose réellement l'appareil relié (parmi ceux qu'on sait lire). */
async function typesExposes(d: Device): Promise<TypeCapteur[]> {
  const services = (await d.services()).map((x) => x.uuid.toLowerCase());
  return ORDRE.filter((t) => services.some((u) => u.startsWith(`0000${SERVICES[t].service.toLowerCase()}-`) || u === SERVICES[t].service.toLowerCase()));
}

/** Se connecte à un capteur trouvé et commence à recevoir ses mesures. */
export async function connecterCapteur(c: Capteur): Promise<boolean> {
  const m = manager();
  if (!m) return false;
  m.stopDeviceScan();
  voulus.add(c.id);
  changer({ etat: 'pret', connexion: c.id });
  try {
    const d = await m.connectToDevice(c.id, { timeout: 10_000 });
    await d.discoverAllServicesAndCharacteristics();
    const exposes = await typesExposes(d);
    const types = exposes.length ? exposes : c.types;
    ecouter(m, d, types);
    deconnexions.get(c.id)?.remove();
    deconnexions.set(
      c.id,
      m.onDeviceDisconnected(c.id, () => {
        changer({ connectes: s.connectes.filter((x) => x.id !== c.id) });
        if (voulus.has(c.id)) setTimeout(() => void connecterCapteur(c), 2000); // il a décroché : on retente doucement
      }),
    );
    const relie: Capteur = { ...c, types };
    changer({ connexion: null, connectes: [...s.connectes.filter((x) => x.id !== c.id), relie], trouves: s.trouves.filter((x) => x.id !== c.id) });
    SecureStore.setItemAsync(CLE_DERNIERS, JSON.stringify(s.connectes.map(({ id, nom, types: t }) => ({ id, nom, types: t })))).catch(() => {});
    return true;
  } catch {
    changer({ connexion: null });
    return false;
  }
}

/** Reconnecte les derniers capteurs utilisés (au démarrage d'une activité), sans rien demander : silencieux s'ils ne sont pas là. */
export async function reconnecterDerniers(): Promise<void> {
  try {
    const brut = await SecureStore.getItemAsync(CLE_DERNIERS);
    const liste = brut ? (JSON.parse(brut) as Partial<Capteur>[]) : [];
    for (const c of Array.isArray(liste) ? liste.slice(0, 6) : []) {
      if (!c || typeof c.id !== 'string' || typeof c.nom !== 'string' || !Array.isArray(c.types)) continue;
      if (s.connectes.some((x) => x.id === c.id) || s.connexion === c.id) continue;
      const types = c.types.filter((t): t is TypeCapteur => ORDRE.includes(t as TypeCapteur));
      if (types.length) await connecterCapteur({ id: c.id, nom: c.nom.slice(0, 40), types });
    }
  } catch {
    // pas de derniers capteurs
  }
}

/** Coupe un capteur. */
export async function deconnecterCapteur(id: string): Promise<void> {
  voulus.delete(id);
  abonnements.get(id)?.forEach((x) => x.remove());
  abonnements.delete(id);
  deconnexions.get(id)?.remove();
  deconnexions.delete(id);
  const restants = s.connectes.filter((c) => c.id !== id);
  changer({
    connectes: restants,
    bpm: restants.some((c) => c.types.includes('fc')) ? s.bpm : null,
    watts: restants.some((c) => c.types.includes('puissance')) ? s.watts : null,
    cadence: restants.some((c) => c.types.includes('cadence') || c.types.includes('puissance') || c.types.includes('course')) ? s.cadence : null,
  });
  await gestionnaire?.cancelDeviceConnection(id).catch(() => {});
}

/** Coupe tout (fin de l'activité) : plus d'écoute, plus de reconnexion. */
export async function deconnecterTous(): Promise<void> {
  gestionnaire?.stopDeviceScan();
  const ids = s.connectes.map((c) => c.id);
  for (const id of ids) await deconnecterCapteur(id);
  changer({ etat: 'pret', trouves: [], connexion: null, bpm: null, watts: null, cadence: null });
}
