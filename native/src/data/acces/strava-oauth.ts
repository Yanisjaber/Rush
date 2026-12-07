// Connexion Strava depuis l'app : fonctions pures (adresse d'autorisation, lecture du retour). Même déroulé que le site :
// oauth-start donne un « state » à usage unique, Strava renvoie vers la fonction strava-oauth-callback, qui renvoie vers l'app par le lien profond rush://strava.

export const RETOUR_APP_STRAVA = 'rush://strava';
export const CLIENT_ID_STRAVA = '248376'; // identifiant public de l'application Strava (le secret reste côté serveur)
const SCOPES_STRAVA = 'read,activity:read_all';

/** Adresse d'autorisation Strava. `state` : jeton à usage unique fourni par le serveur, jamais un JWT. */
export function urlAutorisationStrava(redirectUri: string, state: string): string {
  const params = new URLSearchParams({ client_id: CLIENT_ID_STRAVA, response_type: 'code', redirect_uri: redirectUri, approval_prompt: 'force', scope: SCOPES_STRAVA, state });
  return `https://www.strava.com/oauth/authorize?${params.toString()}`;
}

export type RetourStrava = { connecte: boolean; erreur: string };

/** Lit le lien profond de retour (rush://strava?strava_connected=1 ou ?strava_error=…). `null` si ce n'est pas un retour Strava. L'erreur vient d'une adresse : on la nettoie. */
export function lireRetourStrava(url: string | null | undefined): RetourStrava | null {
  if (!url || !url.startsWith(RETOUR_APP_STRAVA)) return null;
  const params = new URLSearchParams(url.split('?')[1] ?? '');
  const brut = params.get('strava_error');
  const erreur = brut ? brut.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || 'erreur' : '';
  return { connecte: params.get('strava_connected') === '1', erreur };
}

/** Message lisible pour un code d'erreur du retour. */
export function messageErreurStrava(code: string): string {
  if (!code) return '';
  if (code === 'access_denied') return "Tu as refusé l'accès à Strava. Réessaie en acceptant les autorisations.";
  if (code === 'invalid_state') return 'La demande de connexion a expiré. Relance la connexion.';
  return `La connexion à Strava a échoué (${code}).`;
}

export const ECRAN_CONNEXIONS = '/parametres/connexions';

/**
 * Le lien de retour rush://strava n'est pas une page de l'app : sans cette règle, le routeur cherche l'écran « /strava », ne le trouve pas et affiche « écran introuvable »
 * (la connexion est pourtant enregistrée côté serveur). On l'envoie sur l'écran Connexions, où le retour est lu (CarteStrava). Tout autre lien reste tel quel.
 */
export function routeDuLienProfond(chemin: string): string {
  return /^(rush:\/\/|\/)(strava|polar|withings|whoop|oura|intervals|wahoo)(?=[/?#]|$)/i.test(chemin) ? ECRAN_CONNEXIONS : chemin;
}
