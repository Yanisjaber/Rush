// Export de toutes les données du compte en un fichier JSON (sauvegarde et droit à la portabilité), à la carte : l'utilisateur coche ce qu'il veut.
// On lit seulement ses propres lignes (la RLS l'impose de toute façon). Jamais de jeton de connexion. La lecture est passée en paramètre : logique pure, testable.

export type CategorieExport = 'seances' | 'sommeil' | 'programmes' | 'profil' | 'streams';

export interface TableExport {
  cle: string;
  table: string;
  colonnes: string;
  categorie: CategorieExport;
}

// Mêmes tables que l'export du site. Les colonnes lourdes (flux GPS) ne sont lues que dans la catégorie « streams ».
export const TABLES_EXPORT: TableExport[] = [
  { cle: 'seances', table: 'activities', categorie: 'seances', colonnes: 'id,strava_id,source,name,sport,discipline,category,start_date_local,moving_time,elapsed_time,distance_km,total_elevation_gain,avg_speed_kmh,avg_heartrate,max_heartrate,avg_watts,max_watts,np,ftp_at_time,avg_cadence,kj,calories,tss,rpe,user_notes,planned_id,merged_into,priority,target,course_dplus,tri,stages,laps,lap_details,gpx_name,result_place,result_total,result_catev' },
  { cle: 'retouches', table: 'activity_edits', categorie: 'seances', colonnes: '*' },
  { cle: 'seances_prevues', table: 'activity_planned', categorie: 'seances', colonnes: 'id,name,date,sport,duration,tss,category,km,start_date_local,rpe,d_plus,notes,structure,priority,type' },
  { cle: 'modeles', table: 'activity_template', categorie: 'seances', colonnes: '*' },
  { cle: 'forme_par_jour', table: 'daily_metrics', categorie: 'seances', colonnes: '*' },
  { cle: 'records_puissance', table: 'power_profile', categorie: 'seances', colonnes: '*' },
  { cle: 'records_puissance_par_sport', table: 'power_profile_sport', categorie: 'seances', colonnes: '*' },
  { cle: 'sommeil', table: 'garmin_sleep', categorie: 'sommeil', colonnes: '*' },
  { cle: 'sante', table: 'health_metrics', categorie: 'sommeil', colonnes: '*' },
  { cle: 'exercices_perso', table: 'strength_exercises', categorie: 'programmes', colonnes: '*' },
  { cle: 'programmes_force', table: 'strength_programs', categorie: 'programmes', colonnes: '*' },
  { cle: 'series_force', table: 'strength_sets', categorie: 'programmes', colonnes: '*' },
  { cle: 'tests_hyrox', table: 'hyrox_tests', categorie: 'programmes', colonnes: '*' },
  { cle: 'objectif_hyrox', table: 'hyrox_objectif', categorie: 'programmes', colonnes: '*' },
  { cle: 'efforts_hyrox', table: 'hyrox_efforts', categorie: 'programmes', colonnes: '*' },
  { cle: 'cycles', table: 'training_cycles', categorie: 'programmes', colonnes: '*' },
  { cle: 'profil', table: 'user_profiles', categorie: 'profil', colonnes: '*' },
  { cle: 'preferences', table: 'user_preferences', categorie: 'profil', colonnes: '*' },
  { cle: 'jours_repos', table: 'rest_day', categorie: 'profil', colonnes: '*' },
  { cle: 'notes', table: 'day_notes', categorie: 'profil', colonnes: '*' },
  { cle: 'objectifs_annuels', table: 'yearly_goals', categorie: 'profil', colonnes: '*' },
  { cle: 'flux_gps', table: 'activities', categorie: 'streams', colonnes: 'id,streams_gz' },
];

export interface ChoixExport {
  id: CategorieExport;
  titre: string;
  detail: string;
  /** Coché au départ ? Les flux GPS sont lourds : décochés. */
  parDefaut: boolean;
}

export const CHOIX_EXPORT: ChoixExport[] = [
  { id: 'seances', titre: 'Séances', detail: 'Séances, séances prévues, forme, records', parDefaut: true },
  { id: 'sommeil', titre: 'Sommeil et santé', detail: 'Nuits et mesures de santé', parDefaut: true },
  { id: 'programmes', titre: 'Programmes', detail: 'Muscu, Hyrox, cycles', parDefaut: true },
  { id: 'profil', titre: 'Profil et réglages', detail: 'Profil, préférences, notes, objectifs', parDefaut: true },
  { id: 'streams', titre: 'Flux GPS', detail: 'Les traces des sorties importées (lourd)', parDefaut: false },
];

const PAGE = 1000;
const PAGE_LOURDE = 25; // les flux GPS pèsent jusqu'à 1 Mo par ligne : petites pages
const MAX_LIGNES = 50000; // plafond de sécurité par table

/** Lit une page de lignes [debut, fin] d'une table : { lignes } ou { erreur: true }. */
export type LirePage = (table: string, colonnes: string, debut: number, fin: number) => Promise<{ lignes: unknown[]; erreur: boolean }>;

export interface ResultatExport {
  contenu: Record<string, unknown>;
  /** Tables illisibles ou tronquées : on le dit, l'export n'est alors pas complet. */
  avertissements: string[];
}

export function tablesDesChoix(choisies: CategorieExport[]): TableExport[] {
  return TABLES_EXPORT.filter((t) => choisies.includes(t.categorie));
}

/** Lit une table par pages. Une table absente ou illisible est signalée sans bloquer le reste. */
async function lireTable(lire: LirePage, t: TableExport, avertissements: string[]): Promise<unknown[]> {
  const taille = t.categorie === 'streams' ? PAGE_LOURDE : PAGE;
  const lignes: unknown[] = [];
  for (let debut = 0; debut < MAX_LIGNES; debut += taille) {
    const r = await lire(t.table, t.colonnes, debut, debut + taille - 1);
    if (r.erreur) {
      avertissements.push(t.table);
      return lignes;
    }
    lignes.push(...r.lignes);
    if (r.lignes.length < taille) return lignes;
  }
  avertissements.push(`${t.table} (tronquée à ${MAX_LIGNES} lignes)`);
  return lignes;
}

export async function construireExport(lire: LirePage, choisies: CategorieExport[], email: string, onProgres: (pct: number, texte: string) => void = () => {}): Promise<ResultatExport> {
  const tables = tablesDesChoix(choisies);
  const avertissements: string[] = [];
  const contenu: Record<string, unknown> = { application: 'Rush', exporte_le: new Date().toISOString(), compte: { email } };
  for (const [i, t] of tables.entries()) {
    onProgres(Math.round((i / Math.max(1, tables.length)) * 100), `Lecture : ${t.cle.replace(/_/g, ' ')}…`);
    contenu[t.cle] = await lireTable(lire, t, avertissements);
  }
  onProgres(100, 'Fichier prêt');
  return { contenu, avertissements };
}

/** Nom du fichier : rush-export-AAAA-MM-JJ.json */
export const nomFichierExport = (date = new Date()): string => `rush-export-${date.toISOString().slice(0, 10)}.json`;
