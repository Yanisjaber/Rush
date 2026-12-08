import { dateIsoLocale } from '../../outils/format';
import { sb } from '../supabase';
import { MESURES_VOLUMINEUSES } from '../../sante/apple-jours';
import { valeurValide, type LigneMesure } from '../../sante/sante-catalogue';
import type { Nuit } from '../../types';
import { resultat, type Reponse, type Resultat } from './commun';

// ---------------------------------------------------------------------------
// Sommeil (nuits Garmin déjà importées)
// ---------------------------------------------------------------------------

// Colonnes de garmin_sleep, sans `hr_stream` (gros JSON, chargé seulement à l'ouverture d'une nuit)
const COLONNES_SOMMEIL =
  'date,bedtime,wake_time,total_sec,deep_sec,light_sec,rem_sec,awake_sec,awake_count,restless_count,avg_stress,avg_heart_rate,resting_heart_rate,body_battery_change,hrv_avg,hrv_status,resp_avg,resp_min,resp_max,spo2_avg,score,score_qualifier,segments';

/** Nuits Garmin des N derniers jours (la plus récente d'abord). */
export async function chargerSommeil(userId: string, jours = 90): Promise<Resultat<Nuit[]>> {
  const r = await sb.from('garmin_sleep').select(COLONNES_SOMMEIL).eq('user_id', userId).order('date', { ascending: false }).limit(jours);
  return resultat<Nuit[]>(r as Reponse, 'Impossible de charger ton sommeil.');
}

/** FC minute par minute d'UNE nuit ([minute, bpm]) : colonne lourde, chargée seulement quand on ouvre le détail. */
export async function chargerFcNuit(userId: string, date: string): Promise<Resultat<[number, number][]>> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return { data: null, erreur: 'Date invalide.' };
  const r = await sb.from('garmin_sleep').select('hr_stream').eq('user_id', userId).eq('date', date).maybeSingle();
  const res = resultat<{ hr_stream?: unknown }>(r as Reponse, 'Impossible de charger la FC de cette nuit.');
  const flux = res.data?.hr_stream;
  return { data: Array.isArray(flux) ? (flux as [number, number][]) : null, erreur: res.erreur };
}

// ---------------------------------------------------------------------------
// Données de santé (table health_metrics) : ressenti, événements, corps, nutrition, mesures d'appareils
// ---------------------------------------------------------------------------

/** Les mesures de santé des N derniers jours (toutes sources : la priorité se règle ensuite avec resoudreMesures). */
export async function chargerMesuresSante(userId: string, jours = 120): Promise<Resultat<LigneMesure[]>> {
  const depuis = new Date();
  depuis.setDate(depuis.getDate() - jours);
  const r = await sb
    .from('health_metrics')
    .select('date,metric,value,source')
    .eq('user_id', userId)
    .gte('date', dateIsoLocale(depuis))
    // Les totaux de chaque jour (pas, FC du jour…) font ~15 lignes par jour : ils ne passent pas par ici, ils noieraient les 8 000 lignes utiles
    .not('metric', 'in', `(${MESURES_VOLUMINEUSES.join(',')})`)
    .order('date', { ascending: false })
    .limit(8000);
  return resultat<LigneMesure[]>(r, 'Impossible de charger tes données de santé.');
}

/** TOUTES les pesées (poids_kg, toutes sources, tout l'historique), pour le suivi des watts par kilo : la priorité se règle ensuite avec resoudreMesures. */
export async function chargerPeseesHistorique(userId: string): Promise<Resultat<LigneMesure[]>> {
  const toutes: LigneMesure[] = [];
  for (let page = 0; page < 20; page++) {
    const r = await sb
      .from('health_metrics')
      .select('date,metric,value,source')
      .eq('user_id', userId)
      .eq('metric', 'poids_kg')
      .order('date', { ascending: true })
      .range(page * 1000, (page + 1) * 1000 - 1);
    const res = resultat<LigneMesure[]>(r, 'Impossible de charger ton historique de poids.');
    if (res.erreur || !res.data) return { data: null, erreur: res.erreur || 'Impossible de charger ton historique de poids.' };
    toutes.push(...res.data);
    if (res.data.length < 1000) break;
  }
  return { data: toutes, erreur: '' };
}

/** Enregistre (ou remplace) une mesure saisie à la main pour un jour. La valeur est vérifiée avec le catalogue avant tout envoi. */
export async function enregistrerMesureSante(userId: string, date: string, metric: string, brut: unknown): Promise<{ erreur: string }> {
  const value = valeurValide(metric, brut);
  if (value == null || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { erreur: 'Valeur non valide.' };
  const r = await sb.from('health_metrics').upsert({ user_id: userId, date, metric, value, source: 'manual' }, { onConflict: 'user_id,date,metric,source' });
  if (r.error) {
    console.error('[app/api] mesure', r.error.code || '');
    return { erreur: "Impossible d'enregistrer cette donnée de santé." };
  }
  return { erreur: '' };
}

/** Efface une mesure saisie à la main (jamais celles d'un appareil). */
export async function supprimerMesureSante(userId: string, date: string, metric: string): Promise<{ erreur: string }> {
  const r = await sb.from('health_metrics').delete().eq('user_id', userId).eq('date', date).eq('metric', metric).eq('source', 'manual');
  if (r.error) {
    console.error('[app/api] mesure', r.error.code || '');
    return { erreur: "Impossible d'effacer cette donnée." };
  }
  return { erreur: '' };
}
