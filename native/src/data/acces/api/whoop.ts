import { SUPABASE_URL } from '@/config';
import { sb } from '../supabase';
import { RETOUR_APP_WHOOP, urlAutorisationWhoop } from '../whoop-oauth';
import type { Resultat } from './commun';

// Whoop : l'app ne touche jamais aux jetons, tout passe par les fonctions serveur oauth-start et whoop-sync (les jetons restent dans Vault).

export interface ConnexionWhoop {
  last_sync_at: string | null;
  last_sync_status: string | null;
  first_connected_at: string | null;
}

/** Statut de la connexion Whoop (null si pas connecté). */
export async function chargerConnexionWhoop(userId: string): Promise<Resultat<ConnexionWhoop | null>> {
  const r = await sb.from('connexions_app').select('last_sync_at,last_sync_status,first_connected_at').eq('user_id', userId).eq('app', 'whoop').maybeSingle();
  if (r.error) {
    console.error('[app/api] whoop', r.error.code || '');
    return { data: null, erreur: 'Impossible de lire ta connexion Whoop.' };
  }
  return { data: (r.data as ConnexionWhoop | null) ?? null, erreur: '' };
}

async function jeton(): Promise<string | null> {
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}

/** Demande un « state » à usage unique au serveur (oauth-start), puis renvoie l'adresse d'autorisation Whoop à ouvrir. */
export async function preparerConnexionWhoop(): Promise<Resultat<string>> {
  const echec = { data: null, erreur: 'Impossible de démarrer la connexion Whoop. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/oauth-start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'whoop', returnUrl: RETOUR_APP_WHOOP }),
    });
    const corps = (await res.json().catch(() => null)) as { state?: string } | null;
    if (!res.ok || !corps?.state) return echec;
    return { data: urlAutorisationWhoop(`${SUPABASE_URL}/functions/v1/whoop-oauth-callback`, corps.state), erreur: '' };
  } catch {
    return echec;
  }
}

export interface ResultatSynchroWhoop {
  lignes: number;
  jours: number;
}

/** Importe les nuits et la récupération (HRV, FC de repos, SpO₂) des 30 derniers jours de Whoop.
 * `annee` : toute cette année civile à la place des derniers jours (l'import de tout l'historique l'appelle année par année). */
export async function synchroniserWhoop(annee?: number): Promise<Resultat<ResultatSynchroWhoop>> {
  const echec = { data: null, erreur: 'Impossible de synchroniser Whoop. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/whoop-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync', ...(annee ? { annee } : {}) }),
    });
    const corps = (await res.json().catch(() => null)) as { error?: string; lignes?: number; jours?: number } | null;
    if (res.status === 409) return { data: null, erreur: 'Whoop ne répond plus à Rush. Déconnecte puis reconnecte Whoop.' };
    if (res.status === 429) return { data: null, erreur: 'Whoop demande de patienter un peu. Réessaie dans quelques minutes.' };
    if (!res.ok || !corps || corps.error) return echec;
    return { data: { lignes: corps.lignes ?? 0, jours: corps.jours ?? 0 }, erreur: '' };
  } catch {
    return echec;
  }
}

/** Déconnecte Whoop : retire la connexion et les mesures venues de Whoop. */
export async function deconnecterWhoop(): Promise<Resultat<true>> {
  const echec = { data: null, erreur: 'Impossible de déconnecter Whoop. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/whoop-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disconnect' }),
    });
    return res.ok ? { data: true, erreur: '' } : echec;
  } catch {
    return echec;
  }
}
