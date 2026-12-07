// Connexion Wahoo depuis l'app : fonctions pures. Même déroulé que Strava, Polar et Withings : oauth-start donne un « state » à usage unique,
// Wahoo renvoie vers la fonction wahoo-oauth-callback, qui renvoie vers l'app par le lien profond rush://wahoo.

export const RETOUR_APP_WAHOO = 'rush://wahoo';
export const CLIENT_ID_WAHOO = 'fsdCHPMSnnp2EPycdf93HH21ffB0Pv4CnZP41IIAyug'; // identifiant public de l'application Wahoo (le secret reste côté serveur)
// Lecture seule : le profil (obligatoire, sinon Wahoo répond 403), les séances, et « offline_data » pour garder l'accès sans se reconnecter.
const SCOPES_WAHOO = 'user_read workouts_read offline_data';

/** Adresse d'autorisation Wahoo. `redirectUri` : celle de la fonction de retour, la même que dans le tableau de bord Wahoo. `state` : jeton à usage unique fourni par le serveur. */
export function urlAutorisationWahoo(redirectUri: string, state: string): string {
  const params = new URLSearchParams({ response_type: 'code', client_id: CLIENT_ID_WAHOO, redirect_uri: redirectUri, scope: SCOPES_WAHOO, state });
  return `https://api.wahooligan.com/oauth/authorize?${params.toString()}`;
}

export type RetourWahoo = { connecte: boolean; erreur: string };

/** Lit le lien profond de retour (rush://wahoo?wahoo_connected=1 ou ?wahoo_error=…). `null` si ce n'est pas un retour Wahoo. L'erreur vient d'une adresse : on la nettoie. */
export function lireRetourWahoo(url: string | null | undefined): RetourWahoo | null {
  if (!url || !url.startsWith(RETOUR_APP_WAHOO)) return null;
  const params = new URLSearchParams(url.split('?')[1] ?? '');
  const brut = params.get('wahoo_error');
  const erreur = brut ? brut.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || 'erreur' : '';
  return { connecte: params.get('wahoo_connected') === '1', erreur };
}

/** Message lisible pour un code d'erreur du retour. */
export function messageErreurWahoo(code: string): string {
  if (!code) return '';
  if (code === 'access_denied') return "Tu as refusé l'accès à Wahoo. Réessaie en acceptant les autorisations.";
  if (code === 'invalid_state') return 'La demande de connexion a expiré. Relance la connexion.';
  return `La connexion à Wahoo a échoué (${code}).`;
}
