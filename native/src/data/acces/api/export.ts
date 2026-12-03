import { File, Paths } from 'expo-file-system';
import { Share } from 'react-native';
import { sb } from '../supabase';
import { construireExport, nomFichierExport, type CategorieExport, type LirePage } from '../export-donnees';

/** Compte les lignes de chaque catégorie (pour afficher « 184 » à côté de « Séances »). Une catégorie illisible n'a pas de nombre. */
export async function compterDonnees(userId: string): Promise<Partial<Record<CategorieExport, number>>> {
  const compter = async (table: string) => {
    const r = await sb.from(table).select('*', { count: 'exact', head: true }).eq('user_id', userId);
    return r.error ? null : (r.count ?? 0);
  };
  const [seances, nuits, series, profil] = await Promise.all([compter('activities'), compter('garmin_sleep'), compter('strength_programs'), compter('user_profiles')]);
  const sortie: Partial<Record<CategorieExport, number>> = {};
  if (seances != null) sortie.seances = seances;
  if (nuits != null) sortie.sommeil = nuits;
  if (series != null) sortie.programmes = series;
  if (profil != null) sortie.profil = profil;
  return sortie;
}

export type IssueExport = { ok: true; avertissements: string[] } | { ok: false; message: string };

/** Lit les données choisies, écrit le fichier dans le cache du téléphone et ouvre la feuille de partage iOS (Fichiers, AirDrop, mail…). Rien n'est envoyé à Rush. */
export async function exporterEtPartager(userId: string, email: string, choisies: CategorieExport[], onProgres: (pct: number, texte: string) => void): Promise<IssueExport> {
  const lire: LirePage = async (table, colonnes, debut, fin) => {
    const r = await sb.from(table).select(colonnes).eq('user_id', userId).range(debut, fin);
    if (r.error) {
      console.error('[app/api] export', table, r.error.code || '');
      return { lignes: [], erreur: true };
    }
    return { lignes: (r.data ?? []) as unknown[], erreur: false };
  };
  try {
    const { contenu, avertissements } = await construireExport(lire, choisies, email, onProgres);
    const fichier = new File(Paths.cache, nomFichierExport());
    if (fichier.exists) fichier.delete();
    fichier.create();
    fichier.write(JSON.stringify(contenu, null, 2));
    try {
      await Share.share({ url: fichier.uri });
    } finally {
      // Le fichier contient des données de santé : on ne le laisse pas traîner dans le cache
      try {
        fichier.delete();
      } catch {
        /* déjà supprimé */
      }
    }
    return { ok: true, avertissements };
  } catch (e) {
    console.error('[app/api] export', e instanceof Error ? e.name : 'erreur');
    return { ok: false, message: "L'export a échoué. Réessaie dans un instant." };
  }
}
