// Connexion Intervals.icu depuis l'app : fonctions pures. Même déroulé que Strava, Polar, Withings et Whoop : oauth-start donne un « state » à usage unique,
// Intervals.icu renvoie vers la fonction intervals-oauth-callback, qui renvoie vers l'app par le lien profond rush://intervals.

export const RETOUR_APP_INTERVALS = 'rush://intervals';
/**
 * Identifiant public de l'application Intervals.icu (le secret reste côté serveur). Vide tant que la demande d'accès OAuth n'est pas approuvée
 * (l'app est « EN ATTENTE ») : la connexion est alors refusée proprement au lieu d'ouvrir une page d'erreur.
 */
export const CLIENT_ID_INTERVALS = '2247';
// Lecture seule : activités et bien-être, rien d'autre
const SCOPES_INTERVALS = 'ACTIVITY:READ,WELLNESS:READ';

/** Vrai quand le client_id est connu, donc quand la connexion peut être lancée. */
export const intervalsActif = (): boolean => CLIENT_ID_INTERVALS.length > 0;

/** Adresse d'autorisation Intervals.icu. `redirectUri` : celle de la fonction de retour, la même que dans la demande d'accès. `state` : jeton à usage unique fourni par le serveur. */
export function urlAutorisationIntervals(redirectUri: string, state: string): string {
  const params = new URLSearchParams({ client_id: CLIENT_ID_INTERVALS, redirect_uri: redirectUri, scope: SCOPES_INTERVALS, state });
  return `https://intervals.icu/oauth/authorize?${params.toString()}`;
}

export type RetourIntervals = { connecte: boolean; erreur: string };

/** Lit le lien profond de retour (rush://intervals?intervals_connected=1 ou ?intervals_error=…). `null` si ce n'est pas un retour Intervals.icu. L'erreur vient d'une adresse : on la nettoie. */
export function lireRetourIntervals(url: string | null | undefined): RetourIntervals | null {
  if (!url || !url.startsWith(RETOUR_APP_INTERVALS)) return null;
  const params = new URLSearchParams(url.split('?')[1] ?? '');
  const brut = params.get('intervals_error');
  const erreur = brut ? brut.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || 'erreur' : '';
  return { connecte: params.get('intervals_connected') === '1', erreur };
}

/** Message lisible pour un code d'erreur du retour. */
export function messageErreurIntervals(code: string): string {
  if (!code) return '';
  if (code === 'access_denied') return "Tu as refusé l'accès à Intervals.icu. Réessaie en acceptant les autorisations.";
  if (code === 'invalid_state') return 'La demande de connexion a expiré. Relance la connexion.';
  return `La connexion à Intervals.icu a échoué (${code}).`;
}
