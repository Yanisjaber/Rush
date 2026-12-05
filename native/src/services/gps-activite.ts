import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { ajouterPositions } from '@/stores/enregistrement-activite';

// Le GPS du téléphone pendant une activité. La tâche tourne aussi écran verrouillé (iOS garde l'app vivante tant que la localisation est utilisée,
// avec la pastille bleue dans la barre d'état). Ce fichier doit être importé au lancement de l'app (voir app/_layout.tsx) : la tâche doit exister
// avant que le système la réveille.
const TACHE = 'rush-gps-activite';

TaskManager.defineTask(TACHE, async ({ data, error }) => {
  if (error || !data) return;
  const { locations } = data as { locations?: Location.LocationObject[] };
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

export type EtatGps = 'ok' | 'refuse' | 'indisponible';

/** Demande l'autorisation (« pendant l'utilisation », puis « toujours » pour l'écran verrouillé) et lance le suivi. Refus de « toujours » : le suivi marche quand même app ouverte. */
export async function demarrerGps(): Promise<EtatGps> {
  try {
    if (!(await Location.hasServicesEnabledAsync())) return 'indisponible';
    const avant = await Location.requestForegroundPermissionsAsync();
    if (avant.status !== 'granted') return 'refuse';
    try {
      await Location.requestBackgroundPermissionsAsync();
    } catch {
      // « toujours » refusé ou impossible : on continue app ouverte
    }
    if (await Location.hasStartedLocationUpdatesAsync(TACHE)) await Location.stopLocationUpdatesAsync(TACHE);
    await Location.startLocationUpdatesAsync(TACHE, {
      accuracy: Location.Accuracy.BestForNavigation,
      timeInterval: 1000,
      distanceInterval: 3,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      activityType: Location.ActivityType.Fitness,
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
    return await Location.hasStartedLocationUpdatesAsync(TACHE);
  } catch {
    return false;
  }
}

export async function arreterGps(): Promise<void> {
  try {
    if (await Location.hasStartedLocationUpdatesAsync(TACHE)) await Location.stopLocationUpdatesAsync(TACHE);
  } catch {
    // déjà arrêté
  }
}
