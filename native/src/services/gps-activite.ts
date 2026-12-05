import type * as TypesLocation from 'expo-location';
import { ajouterPositions } from '@/stores/enregistrement-activite';

// Le GPS du téléphone pendant une activité. La tâche tourne aussi écran verrouillé (iOS garde l'app vivante tant que la localisation est utilisée,
// avec la pastille bleue dans la barre d'état). Ce fichier doit être importé au lancement de l'app (voir app/_layout.tsx) : la tâche doit exister
// avant que le système la réveille.
const TACHE = 'rush-gps-activite';

// Les modules natifs sont chargés avec un garde-fou : une app pas encore recompilée avec le GPS (ancienne version sur le téléphone ou le simulateur) démarre quand même,
// et le GPS y est simplement « indisponible » au lieu de planter l'écran de lancement.
type ModuleLocation = typeof TypesLocation;
let Loc: ModuleLocation | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Loc = require('expo-location') as ModuleLocation;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const TaskManager = require('expo-task-manager') as typeof import('expo-task-manager');
  TaskManager.defineTask(TACHE, async ({ data, error }) => {
    if (error || !data) return;
    const { locations } = data as { locations?: TypesLocation.LocationObject[] };
    if (!locations?.length) return;
    ajouterPositions(
      locations.map((l) => ({
        lat: l.coords.latitude,
        lon: l.coords.longitude,
        alt: l.coords.altitude != null && Number.isFinite(l.coords.altitude) ? l.coords.altitude : null,
        precision: l.coords.accuracy != null && Number.isFinite(l.coords.accuracy) ? l.coords.accuracy : null,
        instantMs: l.timestamp,
      })),
    );
  });
} catch {
  Loc = null;
}

export type EtatGps = 'ok' | 'refuse' | 'indisponible';

/** Demande l'autorisation (« pendant l'utilisation », puis « toujours » pour l'écran verrouillé) et lance le suivi. Refus de « toujours » : le suivi marche quand même app ouverte. */
export async function demarrerGps(): Promise<EtatGps> {
  if (!Loc) return 'indisponible';
  try {
    if (!(await Loc.hasServicesEnabledAsync())) return 'indisponible';
    const avant = await Loc.requestForegroundPermissionsAsync();
    if (avant.status !== 'granted') return 'refuse';
    try {
      await Loc.requestBackgroundPermissionsAsync();
    } catch {
      // « toujours » refusé ou impossible : on continue app ouverte
    }
    if (await Loc.hasStartedLocationUpdatesAsync(TACHE)) await Loc.stopLocationUpdatesAsync(TACHE);
    await Loc.startLocationUpdatesAsync(TACHE, {
      accuracy: Loc.Accuracy.BestForNavigation,
      timeInterval: 1000,
      distanceInterval: 3,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      activityType: Loc.ActivityType.Fitness,
      foregroundService: { notificationTitle: 'Rush enregistre ton activité', notificationBody: 'Le GPS suit ton parcours.' },
    });
    return 'ok';
  } catch {
    return 'indisponible';
  }
}

/** Le suivi est-il déjà lancé ? (à la reprise d'une activité après une fermeture de l'app) */
export async function gpsActif(): Promise<boolean> {
  try {
    return !!Loc && (await Loc.hasStartedLocationUpdatesAsync(TACHE));
  } catch {
    return false;
  }
}

export async function arreterGps(): Promise<void> {
  try {
    if (Loc && (await Loc.hasStartedLocationUpdatesAsync(TACHE))) await Loc.stopLocationUpdatesAsync(TACHE);
  } catch {
    // déjà arrêté
  }
}
