import { SUPABASE_URL } from '@/config';
import { sb } from '../supabase';
import { RETOUR_APP_STRAVA, urlAutorisationStrava } from '../strava-oauth';
import { supprimerCompteAvec, type AppelFonction, type Progres, type ResultatSuppression } from '../suppression-compte';
import type { Resultat } from './commun';

/** Appelle une fonction serveur « delete-account » avec le jeton de la session (jamais de clé secrète dans l'app). */
export async function supprimerMonCompte(confirmation: string, onProgres?: Progres): Promise<ResultatSuppression> {
  const appeler: AppelFonction = async (corps) => {
    const { data: s } = await sb.auth.getSession();
    const jeton = s.session?.access_token;
    if (!jeton) return { ok: false, statut: 401, data: null };
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/delete-account`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(corps),
      });
      return { ok: res.ok, statut: res.status, data: (await res.json().catch(() => null)) as Record<string, unknown> | null };
    } catch {
      return { ok: false, statut: 0, data: null };
    }
  };
  return supprimerCompteAvec(appeler, confirmation, onProgres);
}

// ---------------------------------------------------------------------------
// Connexions (statut seulement : les jetons restent dans le Vault, lus par les Edge Functions)
// ---------------------------------------------------------------------------

export interface ConnexionStrava {
  external_id: string | null;
  athlete_name: string | null;
  last_sync_at: string | null;
  last_sync_status: string | null;
  first_connected_at: string | null;
}

/** Statut Strava + compteurs (activités, nuits de sommeil déjà importées). */
export async function chargerConnexions(userId: string): Promise<Resultat<{ strava: ConnexionStrava | null; nbActivites: number; nbNuits: number }>> {
  const [strava, activites, nuits] = await Promise.all([
    sb.from('connexions_app').select('external_id,athlete_name,last_sync_at,last_sync_status,first_connected_at').eq('user_id', userId).eq('app', 'strava').maybeSingle(),
    sb.from('activities').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    sb.from('garmin_sleep').select('date', { count: 'exact', head: true }).eq('user_id', userId),
  ]);
  if (strava.error) {
    console.error('[app/api] connexions', strava.error.code || '');
    return { data: null, erreur: 'Impossible de charger tes connexions.' };
  }
  return { data: { strava: strava.data as ConnexionStrava | null, nbActivites: activites.count || 0, nbNuits: nuits.count || 0 }, erreur: '' };
}

/**
 * Déconnecte Strava par la fonction « disconnect-integration » (elle seule touche aux jetons). `effacer` : supprime aussi les données importées de Strava
 * (activités, charge, records), sans retour possible ; sinon elles sont gardées et on pourra reconnecter sans tout re-télécharger.
 */
export async function deconnecterStrava(effacer: boolean): Promise<Resultat<true>> {
  const echec = { data: null, erreur: 'Impossible de déconnecter Strava. Réessaie dans un instant.' };
  const { data: s } = await sb.auth.getSession();
  const jeton = s.session?.access_token;
  if (!jeton) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/disconnect-integration`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'strava', wipe: effacer === true }),
    });
    return res.ok ? { data: true, erreur: '' } : echec;
  } catch {
    return echec;
  }
}

/** Le compte a-t-il au moins une connexion (Strava ou autre) ? `null` si on n'a pas pu le savoir (on ne suppose alors rien). */
export async function aUneConnexion(userId: string): Promise<boolean | null> {
  const r = await sb.from('connexions_app').select('app').eq('user_id', userId).limit(1);
  if (r.error) {
    console.error('[app/api] connexion', r.error.code || '');
    return null;
  }
  return (r.data ?? []).length > 0;
}

/** Change le mot de passe : on revérifie d'abord l'ancien (une session volée ne doit pas suffire), puis on met le nouveau. */
export async function changerMotDePasse(email: string, ancien: string, nouveau: string): Promise<Resultat<true>> {
  const verif = await sb.auth.signInWithPassword({ email, password: ancien });
  if (verif.error) return { data: null, erreur: "L'ancien mot de passe n'est pas le bon." };
  const r = await sb.auth.updateUser({ password: nouveau });
  if (r.error) {
    console.error('[app/api] mot de passe', r.error.code || '');
    if (r.error.code === 'same_password') return { data: null, erreur: "Choisis un mot de passe différent de l'ancien." };
    if (r.error.code === 'weak_password') return { data: null, erreur: 'Ce mot de passe est trop faible. Allonge-le ou ajoute un chiffre.' };
    return { data: null, erreur: 'Impossible de changer le mot de passe. Réessaie dans un instant.' };
  }
  return { data: true, erreur: '' };
}

/** Prépare la connexion Strava : demande un « state » à usage unique au serveur (oauth-start), puis renvoie l'adresse d'autorisation à ouvrir. */
export async function preparerConnexionStrava(): Promise<Resultat<string>> {
  const echec = { data: null, erreur: 'Impossible de démarrer la connexion Strava. Réessaie dans un instant.' };
  const { data: s } = await sb.auth.getSession();
  const jeton = s.session?.access_token;
  if (!jeton) return echec;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/oauth-start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'strava', returnUrl: RETOUR_APP_STRAVA }),
    });
    const corps = (await res.json().catch(() => null)) as { state?: string } | null;
    if (!res.ok || !corps?.state) return echec;
    return { data: urlAutorisationStrava(`${SUPABASE_URL}/functions/v1/strava-oauth-callback`, corps.state), erreur: '' };
  } catch {
    return echec;
  }
}
