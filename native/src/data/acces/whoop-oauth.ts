// Connexion Whoop depuis l'app : fonctions pures. Même déroulé que Strava, Polar et Withings : oauth-start donne un « state » à usage unique,
// Whoop renvoie vers la fonction whoop-oauth-callback, qui renvoie vers l'app par le lien profond rush://whoop.

export const RETOUR_APP_WHOOP = 'rush://whoop';
export const CLIENT_ID_WHOOP = '154cb88f-b078-4afd-9050-df3bcef94b0d'; // identifiant public de l'application Whoop (le secret reste côté serveur)
// « offline » est indispensable : sans lui, Whoop ne donne pas de jeton de renouvellement.
const SCOPES_WHOOP = 'offline read:recovery read:sleep';

/** Adresse d'autorisation Whoop. `redirectUri` : celle de la fonction de retour, la même que dans le tableau de bord Whoop. `state` : jeton à usage unique fourni par le serveur. */
export function urlAutorisationWhoop(redirectUri: string, state: string): string {
  const params = new URLSearchParams({ response_type: 'code', client_id: CLIENT_ID_WHOOP, redirect_uri: redirectUri, scope: SCOPES_WHOOP, state });
  return `https://api.prod.whoop.com/oauth/oauth2/auth?${params.toString()}`;
}

export type RetourWhoop = { connecte: boolean; erreur: string };

/** Lit le lien profond de retour (rush://whoop?whoop_connected=1 ou ?whoop_error=…). `null` si ce n'est pas un retour Whoop. L'erreur vient d'une adresse : on la nettoie. */
export function lireRetourWhoop(url: string | null | undefined): RetourWhoop | null {
  if (!url || !url.startsWith(RETOUR_APP_WHOOP)) return null;
  const params = new URLSearchParams(url.split('?')[1] ?? '');
  const brut = params.get('whoop_error');
  const erreur = brut ? brut.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || 'erreur' : '';
  return { connecte: params.get('whoop_connected') === '1', erreur };
}

/** Message lisible pour un code d'erreur du retour. */
export function messageErreurWhoop(code: string): string {
  if (!code) return '';
  if (code === 'access_denied') return "Tu as refusé l'accès à Whoop. Réessaie en acceptant les autorisations.";
  if (code === 'invalid_state') return 'La demande de connexion a expiré. Relance la connexion.';
  return `La connexion à Whoop a échoué (${code}).`;
}
