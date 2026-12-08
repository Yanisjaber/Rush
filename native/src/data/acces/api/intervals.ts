import { SUPABASE_URL } from '@/config';
import { sb } from '../supabase';
import { intervalsActif, RETOUR_APP_INTERVALS, urlAutorisationIntervals } from '../intervals-oauth';
import type { Resultat } from './commun';

// Intervals.icu : l'app ne touche jamais aux jetons, tout passe par les fonctions serveur oauth-start et intervals-sync (les jetons restent dans Vault).

export interface ConnexionIntervals {
  last_sync_at: string | null;
  last_sync_status: string | null;
  first_connected_at: string | null;
}

/** Statut de la connexion Intervals (null si pas connecté). */
export async function chargerConnexionIntervals(userId: string): Promise<Resultat<ConnexionIntervals | null>> {
  const r = await sb.from('connexions_app').select('last_sync_at,last_sync_status,first_connected_at').eq('user_id', userId).eq('app', 'intervals').maybeSingle();
  if (r.error) {
    console.error('[app/api] intervals', r.error.code || '');
    return { data: null, erreur: 'Impossible de lire ta connexion Intervals.icu.' };
  }
  return { data: (r.data as ConnexionIntervals | null) ?? null, erreur: '' };
}

async function jeton(): Promise<string | null> {
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}

/** Demande un « state » à usage unique au serveur (oauth-start), puis renvoie l'adresse d'autorisation Intervals à ouvrir. */
export async function preparerConnexionIntervals(): Promise<Resultat<string>> {
  const echec = { data: null, erreur: 'Impossible de démarrer la connexion Intervals.icu. Réessaie dans un instant.' };
  if (!intervalsActif()) return { data: null, erreur: "Intervals.icu n'est pas encore activé : la demande d'accès est en cours d'examen." };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/oauth-start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'intervals', returnUrl: RETOUR_APP_INTERVALS }),
    });
    const corps = (await res.json().catch(() => null)) as { state?: string } | null;
    if (!res.ok || !corps?.state) return echec;
    return { data: urlAutorisationIntervals(`${SUPABASE_URL}/functions/v1/intervals-oauth-callback`, corps.state), erreur: '' };
  } catch {
    return echec;
  }
}

export interface ResultatSynchroIntervals {
  /** Activités reçues d'Intervals.icu. */
  lus: number;
  /** Activités ajoutées à Rush. */
  ajoutees: number;
  /** Activités déjà dans Rush (Strava, Apple Santé, Polar…). */
  doublons: number;
  /** Jours de bien-être importés. */
  jours: number;
}

/** Importe les activités (60 jours, sans doublon) et le bien-être (90 jours) d'Intervals.icu.
 * `annee` : toute cette année civile à la place des derniers jours (l'import de tout l'historique l'appelle année par année). */
export async function synchroniserIntervals(annee?: number): Promise<Resultat<ResultatSynchroIntervals>> {
  const echec = { data: null, erreur: 'Impossible de synchroniser Intervals.icu. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/intervals-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync', ...(annee ? { annee } : {}) }),
    });
    const corps = (await res.json().catch(() => null)) as { error?: string; lus?: number; ajoutees?: number; doublons?: number; jours?: number } | null;
    if (res.status === 409) return { data: null, erreur: 'Intervals.icu ne répond plus à Rush. Déconnecte puis reconnecte Intervals.icu.' };
    if (res.status === 429) return { data: null, erreur: 'Intervals.icu demande de patienter un peu. Réessaie dans quelques minutes.' };
    if (!res.ok || !corps || corps.error) return echec;
    return { data: { lus: corps.lus ?? 0, ajoutees: corps.ajoutees ?? 0, doublons: corps.doublons ?? 0, jours: corps.jours ?? 0 }, erreur: '' };
  } catch {
    return echec;
  }
}

/** Déconnecte Intervals.icu : retire la connexion, ses activités et ses mesures. */
export async function deconnecterIntervals(): Promise<Resultat<true>> {
  const echec = { data: null, erreur: 'Impossible de déconnecter Intervals.icu. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/intervals-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disconnect' }),
    });
    return res.ok ? { data: true, erreur: '' } : echec;
  } catch {
    return echec;
  }
}
