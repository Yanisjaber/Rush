import type { Session } from '@supabase/supabase-js';

// Quand l'app démarre sans réseau avec un jeton expiré, supabase-js ne peut pas le rafraîchir et répond « pas de session »,
// alors que la session est toujours dans le Trousseau. On la relit ici pour ouvrir l'app (les écrans affichent leurs messages
// d'erreur habituels) ; dès que le réseau revient, le rafraîchissement automatique remplace le jeton.

/** Nom de la clé de stockage par défaut de supabase-js : sb-<début du nom d'hôte>-auth-token */
export function cleStockageSession(urlSupabase: string): string {
  const hote = new URL(urlSupabase).hostname;
  return `sb-${hote.split('.')[0]}-auth-token`;
}

/** Lit le texte stocké et ne rend la session que s'il est complet (jeton de rafraîchissement et utilisateur présents). */
export function lireSessionStockee(texte: string | null): Session | null {
  if (!texte) return null;
  try {
    const s = JSON.parse(texte);
    if (!s || typeof s !== 'object') return null;
    if (typeof s.access_token !== 'string' || typeof s.refresh_token !== 'string') return null;
    if (!s.user || typeof s.user.id !== 'string') return null;
    return s as Session;
  } catch {
    return null;
  }
}
