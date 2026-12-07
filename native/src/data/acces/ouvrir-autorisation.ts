import { Linking } from 'react-native';

// Ouvre la page d'autorisation d'un service (Strava, Polar, Withings, Whoop, Wahoo, Intervals.icu) dans une fenêtre intégrée à l'app
// (ASWebAuthenticationSession sur iPhone) au lieu de Safari : pas de bouton « ◀ Safari » au retour, la fenêtre se referme toute seule.
// Renvoie l'adresse de retour (rush://…) si la fenêtre l'a captée, sinon null (annulation, ou repli sur Safari : le lien profond arrive alors tout seul par Linking).

type ModuleNavigateur = { openAuthSessionAsync: (url: string, retour: string) => Promise<{ type: string; url?: string }> };

export async function ouvrirAutorisation(url: string, retour: string): Promise<string | null> {
  let module: ModuleNavigateur | null = null;
  try {
    // Chargé à la demande : une app compilée sans ce module native (ancien build) retombe sur Safari au lieu de planter
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    module = require('expo-web-browser') as ModuleNavigateur;
  } catch {
    module = null;
  }
  if (module) {
    try {
      const r = await module.openAuthSessionAsync(url, retour);
      return r.type === 'success' && r.url ? r.url : null;
    } catch {
      // module présent mais module natif absent : on retombe sur Safari
    }
  }
  await Linking.openURL(url);
  return null;
}
