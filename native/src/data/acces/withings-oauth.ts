// Connexion Withings depuis l'app : fonctions pures. Même déroulé que Strava et Polar : oauth-start donne un « state » à usage unique,
// Withings renvoie vers la fonction withings-oauth-callback, qui renvoie vers l'app par le lien profond rush://withings.

export const RETOUR_APP_WITHINGS = 'rush://withings';
export const CLIENT_ID_WITHINGS = '2599b7c19895f6819b5224eaaf17240ced38ccb780d9f60681a3fd04f626531d'; // identifiant public de l'application Withings (le secret reste côté serveur)
const SCOPES_WITHINGS = 'user.info,user.metrics,user.activity';

/** Adresse d'autorisation Withings. `redirectUri` : celle de la fonction de retour, la même que dans le tableau de bord Withings. `state` : jeton à usage unique fourni par le serveur. */
export function urlAutorisationWithings(redirectUri: string, state: string): string {
  const params = new URLSearchParams({ response_type: 'code', client_id: CLIENT_ID_WITHINGS, scope: SCOPES_WITHINGS, redirect_uri: redirectUri, state });
  return `https://account.withings.com/oauth2_user/authorize2?${params.toString()}`;
}

export type RetourWithings = { connecte: boolean; erreur: string };

/** Lit le lien profond de retour (rush://withings?withings_connected=1 ou ?withings_error=…). `null` si ce n'est pas un retour Withings. L'erreur vient d'une adresse : on la nettoie. */
export function lireRetourWithings(url: string | null | undefined): RetourWithings | null {
  if (!url || !url.startsWith(RETOUR_APP_WITHINGS)) return null;
  const params = new URLSearchParams(url.split('?')[1] ?? '');
  const brut = params.get('withings_error');
  const erreur = brut ? brut.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || 'erreur' : '';
  return { connecte: params.get('withings_connected') === '1', erreur };
}

/** Message lisible pour un code d'erreur du retour. */
export function messageErreurWithings(code: string): string {
  if (!code) return '';
  if (code === 'access_denied') return "Tu as refusé l'accès à Withings. Réessaie en acceptant les autorisations.";
  if (code === 'invalid_state') return 'La demande de connexion a expiré. Relance la connexion.';
  return `La connexion à Withings a échoué (${code}).`;
}
