import { SUPABASE_URL } from '@/config';
import { sb } from '../supabase';
import { RETOUR_APP_WITHINGS, urlAutorisationWithings } from '../withings-oauth';
import type { Resultat } from './commun';

// Withings : l'app ne touche jamais aux jetons, tout passe par les fonctions serveur oauth-start et withings-sync (les jetons restent dans Vault).

export interface ConnexionWithings {
  last_sync_at: string | null;
  last_sync_status: string | null;
  first_connected_at: string | null;
}

/** Statut de la connexion Withings (null si pas connecté). */
export async function chargerConnexionWithings(userId: string): Promise<Resultat<ConnexionWithings | null>> {
  const r = await sb.from('connexions_app').select('last_sync_at,last_sync_status,first_connected_at').eq('user_id', userId).eq('app', 'withings').maybeSingle();
  if (r.error) {
    console.error('[app/api] withings', r.error.code || '');
    return { data: null, erreur: 'Impossible de lire ta connexion Withings.' };
  }
  return { data: (r.data as ConnexionWithings | null) ?? null, erreur: '' };
}

async function jeton(): Promise<string | null> {
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}

/** Demande un « state » à usage unique au serveur (oauth-start), puis renvoie l'adresse d'autorisation Withings à ouvrir. */
export async function preparerConnexionWithings(): Promise<Resultat<string>> {
  const echec = { data: null, erreur: 'Impossible de démarrer la connexion Withings. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/oauth-start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'withings', returnUrl: RETOUR_APP_WITHINGS }),
    });
    const corps = (await res.json().catch(() => null)) as { state?: string } | null;
    if (!res.ok || !corps?.state) return echec;
    return { data: urlAutorisationWithings(`${SUPABASE_URL}/functions/v1/withings-oauth-callback`, corps.state), erreur: '' };
  } catch {
    return echec;
  }
}

export interface ResultatSynchroWithings {
  lignes: number;
  jours: number;
}

/** Importe les mesures (poids, masse grasse, masse musculaire) et les nuits récentes de Withings.
 * `annee` : toute cette année civile à la place des derniers jours (l'import de tout l'historique l'appelle année par année). */
export async function synchroniserWithings(annee?: number): Promise<Resultat<ResultatSynchroWithings>> {
  const echec = { data: null, erreur: 'Impossible de synchroniser Withings. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/withings-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync', ...(annee ? { annee } : {}) }),
    });
    const corps = (await res.json().catch(() => null)) as { error?: string; lignes?: number; jours?: number } | null;
    if (res.status === 409) return { data: null, erreur: 'Withings ne répond plus à Rush. Déconnecte puis reconnecte Withings.' };
    if (res.status === 429) return { data: null, erreur: 'Withings demande de patienter un peu. Réessaie dans quelques minutes.' };
    if (!res.ok || !corps || corps.error) return echec;
    return { data: { lignes: corps.lignes ?? 0, jours: corps.jours ?? 0 }, erreur: '' };
  } catch {
    return echec;
  }
}

/** Déconnecte Withings : retire la connexion et les mesures venues de Withings. */
export async function deconnecterWithings(): Promise<Resultat<true>> {
  const echec = { data: null, erreur: 'Impossible de déconnecter Withings. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/withings-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disconnect' }),
    });
    return res.ok ? { data: true, erreur: '' } : echec;
  } catch {
    return echec;
  }
}
