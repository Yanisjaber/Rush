import { sb } from '../supabase';
import { courbeDeLignes, sortieVeloDeLigne, type CleSignal, type EntreeCourbe, type LigneCourbe, type LigneVelo, type PointCourbe, type SortieVelo } from '../../bilan/records.ts';
import type { MesuresAnnee } from '../../bilan/piliers-niveau.ts';
import type { LigneTop } from '../../bilan/records-niveau.ts';
import { courbeCourseDeLignes, signalServeur, type CleCourbeCourse, type LigneCourbeCourse } from '../../bilan/records-course.ts';
import type { LignePiliersCourse } from '../../bilan/piliers-course.ts';
import { resultat, type Resultat } from './commun';

// Les sorties à vélo avec leurs colonnes de records basiques, et la courbe de puissance : les fonctions SQL rpc_sorties_velo et rpc_courbe_puissance ne renvoient que le compte connecté.
const TAILLE_PAGE = 1000; // l'API renvoie au plus 1000 lignes par requête : on lit par pages
const PAGES_MAX = 20; // garde-fou : 20 000 sorties

export async function chargerSortiesVelo(): Promise<Resultat<SortieVelo[]>> {
  const toutes: SortieVelo[] = [];
  for (let page = 0; page < PAGES_MAX; page++) {
    const r = await sb.rpc('rpc_sorties_velo').range(page * TAILLE_PAGE, (page + 1) * TAILLE_PAGE - 1);
    const res = resultat<LigneVelo[]>(r, 'Impossible de charger tes sorties à vélo.');
    if (res.erreur || !res.data) return { data: null, erreur: res.erreur || 'Impossible de charger tes sorties à vélo.' };
    toutes.push(...res.data.map(sortieVeloDeLigne));
    if (res.data.length < TAILLE_PAGE) return { data: toutes, erreur: '' };
  }
  return { data: null, erreur: 'Tes sorties à vélo sont trop nombreuses pour être chargées en entier.' };
}

/** La courbe de puissance (trois meilleures séances par durée) d'une année (« 2026 »), ou de tout l'historique sans année. */
export async function chargerCourbePuissance(annee?: number): Promise<Resultat<PointCourbe[]>> {
  const r = await sb.rpc('rpc_courbe_puissance', annee ? { p_debut: `${annee}-01-01`, p_fin: `${annee}-12-31` } : {});
  const res = resultat<(Omit<LigneCourbe, 'valeur'> & { watts: number })[]>(r, 'Impossible de charger ta courbe de puissance.');
  return res.data ? { data: courbeDeLignes(res.data.map((l) => ({ ...l, valeur: l.watts }))), erreur: '' } : { data: null, erreur: res.erreur };
}

/**
 * Les meilleurs efforts de 20 minutes (une ligne par sortie, les 100 meilleures de chaque année), pour estimer la FTP à chaque époque. Les sorties écartées des calculs sont ignorées par la base.
 * Une année sans effort de 20 minutes ne renvoie rien ; une année en erreur fait échouer le tout (un suivi à trous serait faux).
 */
export async function chargerEfforts20(annees: number[]): Promise<Resultat<{ iso: string; watts: number }[]>> {
  const sortie: { iso: string; watts: number }[] = [];
  const reponses = await Promise.all(annees.map((a) => sb.rpc('rpc_courbe_puissance', { p_debut: `${a}-01-01`, p_fin: `${a}-12-31`, p_duree: 1200, p_n: 100 })));
  for (const r of reponses) {
    const res = resultat<{ start_date_local: string | null; watts: number | string }[]>(r, 'Impossible de charger tes meilleurs efforts.');
    if (res.erreur || !res.data) return { data: null, erreur: res.erreur || 'Impossible de charger tes meilleurs efforts.' };
    for (const l of res.data) {
      const watts = Number(l.watts);
      const iso = String(l.start_date_local || '').slice(0, 10);
      if (iso && Number.isFinite(watts) && watts > 0) sortie.push({ iso, watts });
    }
  }
  return { data: sortie, erreur: '' };
}

/** La courbe d'un autre signal (FC, cadence, couple, vitesse, VAM, descente) : trois meilleures séances par durée, d'une année ou de tout l'historique. */
export async function chargerCourbeSignal(signal: Exclude<CleSignal, 'puissance'>, annee?: number): Promise<Resultat<PointCourbe[]>> {
  const r = await sb.rpc('rpc_courbe_signal', { p_signal: signal, ...(annee ? { p_debut: `${annee}-01-01`, p_fin: `${annee}-12-31` } : {}) });
  const res = resultat<LigneCourbe[]>(r, 'Impossible de charger cette courbe.');
  return res.data ? { data: courbeDeLignes(res.data), erreur: '' } : { data: null, erreur: res.erreur };
}

/** Le podium d'une durée : jusqu'à `n` séances (30 par défaut), d'une année ou de tout l'historique, la meilleure d'abord. Pour la puissance comme pour les autres signaux. */
export async function chargerPodium(signal: CleSignal, duree: number, annee?: number, n = 30): Promise<Resultat<EntreeCourbe[]>> {
  const dates = annee ? { p_debut: `${annee}-01-01`, p_fin: `${annee}-12-31` } : {};
  const r = signal === 'puissance' ? await sb.rpc('rpc_courbe_puissance', { ...dates, p_duree: duree, p_n: n }) : await sb.rpc('rpc_courbe_signal', { p_signal: signal, ...dates, p_duree: duree, p_n: n });
  const res = resultat<(Omit<LigneCourbe, 'valeur'> & { valeur?: number; watts?: number })[]>(r, 'Impossible de charger le podium.');
  if (!res.data) return { data: null, erreur: res.erreur };
  const lignes: LigneCourbe[] = res.data.map((l) => ({ ...l, valeur: Number(l.valeur ?? l.watts) }));
  return { data: courbeDeLignes(lignes)[0]?.top ?? [], erreur: '' };
}

/** La courbe de la course à pied (allure par distance, distance par durée, FC par durée) : trois meilleures séances par point, d'une année ou de tout l'historique. */
export async function chargerCourbeCourse(signal: CleCourbeCourse, annee?: number): Promise<Resultat<PointCourbe[]>> {
  const r = await sb.rpc('rpc_courbe_course', { p_signal: signalServeur(signal), ...(annee ? { p_debut: `${annee}-01-01`, p_fin: `${annee}-12-31` } : {}) });
  const res = resultat<LigneCourbeCourse[]>(r, 'Impossible de charger cette courbe.');
  return res.data ? { data: courbeCourseDeLignes(signal, res.data), erreur: '' } : { data: null, erreur: res.erreur };
}

/** Le classement d'une distance (ou d'une durée) de la course : jusqu'à `n` séances (30 par défaut), la meilleure d'abord. */
export async function chargerPodiumCourse(signal: CleCourbeCourse, cle: number, annee?: number, n = 30): Promise<Resultat<EntreeCourbe[]>> {
  const dates = annee ? { p_debut: `${annee}-01-01`, p_fin: `${annee}-12-31` } : {};
  const r = await sb.rpc('rpc_courbe_course', { p_signal: signalServeur(signal), ...dates, p_cle: cle, p_n: n });
  const res = resultat<LigneCourbeCourse[]>(r, 'Impossible de charger le classement.');
  return res.data ? { data: courbeCourseDeLignes(signal, res.data)[0]?.top ?? [], erreur: '' } : { data: null, erreur: res.erreur };
}

/** Les mesures par année du niveau global du vélo (puissances de pointe, répétabilité, charge) : la fonction SQL rpc_piliers_annuels, une ligne par année. */
export async function chargerPiliersAnnuels(): Promise<Resultat<MesuresAnnee[]>> {
  const r = await sb.rpc('rpc_piliers_annuels');
  const res = resultat<Record<string, unknown>[]>(r, 'Impossible de charger ton niveau global.');
  if (!res.data) return { data: null, erreur: res.erreur };
  const nombre = (v: unknown): number | null => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
  return {
    data: res.data.map((l) => ({
      an: Number(l.an), w5: nombre(l.w5), w300: nombre(l.w300), w1200: nombre(l.w1200), w3600: nombre(l.w3600),
      repRatio: nombre(l.rep_ratio), repW3: nombre(l.rep_w3), repN: Number(l.rep_n) || 0, ctlMax: nombre(l.ctl_max), ctlMoy: nombre(l.ctl_moy), heures: nombre(l.heures), joursActifs: Number(l.jours_actifs) || 0, joursCouverts: Number(l.jours_couverts) || 0,
      nCourbes: Number(l.n_courbes) || 0,
      pRef: nombre(l.p_ref), fcRef: nombre(l.fc_ref), nFc: Number(l.n_fc) || 0,
      driftMed: nombre(l.drift_med), nDrift: Number(l.n_drift) || 0,
    })),
    erreur: '',
  };
}

/** Les mesures par année du niveau global de la course (meilleurs temps et distances de l'année) : la fonction SQL rpc_piliers_course, une ligne par année. */
export async function chargerPiliersCourse(): Promise<Resultat<LignePiliersCourse[]>> {
  const r = await sb.rpc('rpc_piliers_course');
  const res = resultat<Record<string, unknown>[]>(r, 'Impossible de charger ton niveau en course.');
  if (!res.data) return { data: null, erreur: res.erreur };
  const nombre = (v: unknown): number | null => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
  return {
    data: res.data.map((l) => ({ an: Number(l.an), t1000: nombre(l.t1000), t5000: nombre(l.t5000), t10000: nombre(l.t10000), d300: nombre(l.d300), d3600: nombre(l.d3600), nCourbes: Number(l.n_courbes) || 0 })),
    erreur: '',
  };
}

/**
 * Les 5 meilleures séances de chaque durée, pour le niveau trimestre par trimestre : la puissance du vélo (44 durées, on garde celles qui comptent) et la meilleure distance de la course par durée.
 * Deux appels, au plus 300 lignes en tout ; chaque ligne n'a besoin que de la durée, du rang et de la date.
 */
export async function chargerTopRecordsNiveau(): Promise<Resultat<{ velo: LigneTop[]; course: LigneTop[] }>> {
  const [v, c] = await Promise.all([sb.rpc('rpc_courbe_puissance', { p_n: 5 }), sb.rpc('rpc_courbe_course', { p_signal: 'dis', p_n: 5 })]);
  const velo = resultat<{ duree_s: number; rang: number; start_date_local: string }[]>(v, 'Impossible de charger tes records de puissance.');
  const course = resultat<{ cle: number; rang: number; start_date_local: string }[]>(c, 'Impossible de charger tes records de course.');
  if (!velo.data || !course.data) return { data: null, erreur: velo.erreur || course.erreur };
  return {
    data: {
      velo: velo.data.map((l) => ({ cle: l.duree_s, rang: l.rang, start_date_local: l.start_date_local })),
      course: course.data.map((l) => ({ cle: l.cle, rang: l.rang, start_date_local: l.start_date_local })),
    },
    erreur: '',
  };
}
