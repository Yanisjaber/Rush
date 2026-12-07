// Connexion Polar (AccessLink) depuis l'app : fonctions pures. Même déroulé que Strava : oauth-start donne un « state » à usage unique,
// Polar renvoie vers la fonction polar-oauth-callback, qui renvoie vers l'app par le lien profond rush://polar.

export const RETOUR_APP_POLAR = 'rush://polar';
export const CLIENT_ID_POLAR = 'e482add2-4afa-4582-810f-e820c8ced1fd'; // identifiant public du client AccessLink (le secret reste côté serveur)

/** Adresse d'autorisation Polar. L'adresse de retour est celle enregistrée chez Polar (on ne la renvoie pas). `state` : jeton à usage unique fourni par le serveur. */
export function urlAutorisationPolar(state: string): string {
  const params = new URLSearchParams({ response_type: 'code', client_id: CLIENT_ID_POLAR, scope: 'accesslink.read_all', state });
  return `https://flow.polar.com/oauth2/authorization?${params.toString()}`;
}

export type RetourPolar = { connecte: boolean; erreur: string };

/** Lit le lien profond de retour (rush://polar?polar_connected=1 ou ?polar_error=…). `null` si ce n'est pas un retour Polar. L'erreur vient d'une adresse : on la nettoie. */
export function lireRetourPolar(url: string | null | undefined): RetourPolar | null {
  if (!url || !url.startsWith(RETOUR_APP_POLAR)) return null;
  const params = new URLSearchParams(url.split('?')[1] ?? '');
  const brut = params.get('polar_error');
  const erreur = brut ? brut.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || 'erreur' : '';
  return { connecte: params.get('polar_connected') === '1', erreur };
}

/** Message lisible pour un code d'erreur du retour. */
export function messageErreurPolar(code: string): string {
  if (!code) return '';
  if (code === 'access_denied') return "Tu as refusé l'accès à Polar. Réessaie en acceptant les autorisations.";
  if (code === 'invalid_state') return 'La demande de connexion a expiré. Relance la connexion.';
  if (code === 'consent_missing') return 'Polar demande que tu acceptes toutes ses conditions. Réessaie en les acceptant.';
  return `La connexion à Polar a échoué (${code}).`;
}
