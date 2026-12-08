import { SUPABASE_URL } from '@/config';
import { sb } from '../supabase';
import { RETOUR_APP_WAHOO, urlAutorisationWahoo } from '../wahoo-oauth';
import type { Resultat } from './commun';

// Wahoo : l'app ne touche jamais aux jetons, tout passe par les fonctions serveur oauth-start et wahoo-sync (les jetons restent dans Vault).

export interface ConnexionWahoo {
  last_sync_at: string | null;
  last_sync_status: string | null;
  first_connected_at: string | null;
}

/** Statut de la connexion Wahoo (null si pas connecté). */
export async function chargerConnexionWahoo(userId: string): Promise<Resultat<ConnexionWahoo | null>> {
  const r = await sb.from('connexions_app').select('last_sync_at,last_sync_status,first_connected_at').eq('user_id', userId).eq('app', 'wahoo').maybeSingle();
  if (r.error) {
    console.error('[app/api] wahoo', r.error.code || '');
    return { data: null, erreur: 'Impossible de lire ta connexion Wahoo.' };
  }
  return { data: (r.data as ConnexionWahoo | null) ?? null, erreur: '' };
}

async function jeton(): Promise<string | null> {
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}

/** Demande un « state » à usage unique au serveur (oauth-start), puis renvoie l'adresse d'autorisation Wahoo à ouvrir. */
export async function preparerConnexionWahoo(): Promise<Resultat<string>> {
  const echec = { data: null, erreur: 'Impossible de démarrer la connexion Wahoo. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/oauth-start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'wahoo', returnUrl: RETOUR_APP_WAHOO }),
    });
    const corps = (await res.json().catch(() => null)) as { state?: string } | null;
    if (!res.ok || !corps?.state) return echec;
    return { data: urlAutorisationWahoo(`${SUPABASE_URL}/functions/v1/wahoo-oauth-callback`, corps.state), erreur: '' };
  } catch {
    return echec;
  }
}

export interface ResultatSynchroWahoo {
  lus: number;
  ajoutees: number;
  doublons: number;
  /** Historique seulement : reste-t-il des séances plus anciennes, et à quelle page reprendre. */
  suite?: boolean;
  page?: number;
}

/** Importe les séances Wahoo récentes, sans doubler une sortie déjà dans Rush. `page` : une page de tout l'historique (30 séances, de la plus récente à la plus ancienne). */
export async function synchroniserWahoo(page?: number): Promise<Resultat<ResultatSynchroWahoo>> {
  const echec = { data: null, erreur: 'Impossible de synchroniser Wahoo. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/wahoo-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync', ...(page ? { page } : {}) }),
    });
    const corps = (await res.json().catch(() => null)) as { error?: string; lus?: number; ajoutees?: number; doublons?: number; suite?: boolean; page?: number } | null;
    if (res.status === 409) return { data: null, erreur: 'Wahoo ne répond plus à Rush. Déconnecte puis reconnecte Wahoo.' };
    if (res.status === 429) return { data: null, erreur: 'Wahoo demande de patienter un peu. Réessaie dans quelques minutes.' };
    if (!res.ok || !corps || corps.error) return echec;
    return { data: { lus: corps.lus ?? 0, ajoutees: corps.ajoutees ?? 0, doublons: corps.doublons ?? 0, suite: corps.suite, page: corps.page }, erreur: '' };
  } catch {
    return echec;
  }
}

/** Déconnecte Wahoo : révoque l'accès chez Wahoo et retire les séances venues de Wahoo. */
export async function deconnecterWahoo(): Promise<Resultat<true>> {
  const echec = { data: null, erreur: 'Impossible de déconnecter Wahoo. Réessaie dans un instant.' };
  const j = await jeton();
  if (!j) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/wahoo-sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${j}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disconnect' }),
    });
    return res.ok ? { data: true, erreur: '' } : echec;
  } catch {
    return echec;
  }
}
