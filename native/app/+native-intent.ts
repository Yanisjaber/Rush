import { routeDuLienProfond } from '../src/data/acces/strava-oauth';

// Appelé par expo-router pour chaque lien qui ouvre l'app (rush://…). Le retour de Strava (rush://strava?…) n'est pas une page : on l'envoie sur Connexions.
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    return routeDuLienProfond(path);
  } catch {
    return '/';
  }
}
