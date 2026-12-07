import { SUPABASE_URL } from '@/config';
import { sb } from '../supabase';
import { RETOUR_APP_POLAR, urlAutorisationPolar } from '../polar-oauth';
import type { Resultat } from './commun';

// Polar : l'app ne touche jamais au jeton, tout passe par les fonctions serveur oauth-start et polar-sync (le jeton reste dans Vault).

export interface ConnexionPolar {
  last_sync_at: string | null;
  last_sync_status: string | null;
  first_connected_at: string | null;
}

/** Statut de la connexion Polar (null si pas connecté). */
export async function chargerConnexionPolar(userId: string): Promise<Resultat<ConnexionPolar | null>> {
  const r = await sb.from('connexions_app').select('last_sync_at,last_sync_status,first_connected_at').eq('user_id', userId).eq('app', 'polar').maybeSingle();
  if (r.error) {
    console.error('[app/api] polar', r.error.code || '');
    return { data: null, erreur: 'Impossible de lire ta connexion Polar.' };
  }
  return { data: (r.data as ConnexionPolar | null) ?? null, erreur: '' };
}

async function jeton(): Promise<string | null> {
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}

/** Demande un « state » à usage unique au serveur (oauth-start), puis renvoie l'adresse d'autorisation Polar à ouvrir. */
export async function preparerConnexionPolar(): Promise<Resultat<string>> {
  const echec = { data: null, erreur: 'Impossible de démarrer la connexion Polar. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/oauth-start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'polar', returnUrl: RETOUR_APP_POLAR }),
    });
    const corps = (await res.json().catch(() => null)) as { state?: string } | null;
    if (!res.ok || !corps?.state) return echec;
    return { data: urlAutorisationPolar(corps.state), erreur: '' };
  } catch {
    return echec;
  }
}

export interface ResultatSynchroPolar {
  lus: number;
  ajoutees: number;
  doublons: number;
}

/** Importe les séances Polar des 30 derniers jours (la limite de Polar), sans doubler une sortie déjà dans Rush. */
export async function synchroniserPolar(): Promise<Resultat<ResultatSynchroPolar>> {
  const echec = { data: null, erreur: 'Impossible de synchroniser Polar. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/polar-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync' }),
    });
    const corps = (await res.json().catch(() => null)) as { error?: string; lus?: number; ajoutees?: number; doublons?: number } | null;
    if (res.status === 409) return { data: null, erreur: 'Polar ne répond plus à Rush. Déconnecte puis reconnecte Polar.' };
    if (res.status === 429) return { data: null, erreur: 'Polar demande de patienter un peu. Réessaie dans quelques minutes.' };
    if (!res.ok || !corps || corps.error) return echec;
    return { data: { lus: corps.lus ?? 0, ajoutees: corps.ajoutees ?? 0, doublons: corps.doublons ?? 0 }, erreur: '' };
  } catch {
    return echec;
  }
}

/** Déconnecte Polar : révoque l'accès chez Polar et retire les séances venues de Polar (condition du contrat Polar). */
export async function deconnecterPolar(): Promise<Resultat<true>> {
  const echec = { data: null, erreur: 'Impossible de déconnecter Polar. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/polar-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disconnect' }),
    });
    return res.ok ? { data: true, erreur: '' } : echec;
  } catch {
    return echec;
  }
}
