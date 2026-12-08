// Le suivi des watts par kilo dans le temps : le poids et la FTP de chaque époque. Fonctions pures, sans réseau ni écran.
// - Le poids d'une date : la pesée des 60 jours d'avant, sinon des 60 jours d'après ; sans aucune pesée, le poids du profil ; sinon rien (on ne devine pas).
// - La FTP d'une date : estimée d'après tes sorties (95 % de ta meilleure puissance sur 20 minutes dans les 90 jours qui précèdent), puisque l'app ne garde pas l'historique de ta FTP.
// - Les W/kg d'une date : cette FTP divisée par ce poids.

export interface Pesee {
  iso: string;
  kg: number;
}
/** Une sortie avec sa meilleure puissance sur 20 minutes (W). */
export interface Effort20 {
  iso: string;
  watts: number;
}
export interface PointWkg {
  iso: string;
  ftp: number;
  poids: number;
  wkg: number;
}

/** Part de la meilleure puissance sur 20 min qui donne la FTP (le protocole classique). */
export const PART_FTP = 0.95;
/** Fenêtre (jours) où on cherche la meilleure puissance sur 20 min. */
export const FENETRE_FTP_JOURS = 90;
/** Écart maximal (jours) entre une date et la pesée « d'avant » qu'on accepte. */
export const ECART_POIDS_JOURS = 60;

const jour = (iso: string): number => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000;
const valable = (kg: number): boolean => Number.isFinite(kg) && kg > 20 && kg < 250;

/**
 * Le poids (kg) à une date : la dernière pesée des 60 jours qui précèdent, sinon la première des 60 jours qui suivent.
 * S'il existe des pesées mais aucune assez proche, on ne devine pas : null (un W/kg avec un poids d'une autre année serait faux).
 * `repli` (le poids du profil) ne sert que si tu n'as AUCUNE pesée.
 */
export function poidsALaDate(pesees: Pesee[], iso: string, repli?: number | null): number | null {
  const d = jour(iso);
  let avant: Pesee | null = null;
  let apres: Pesee | null = null;
  let aucune = true;
  for (const p of pesees) {
    if (!valable(p.kg)) continue;
    aucune = false;
    const e = jour(p.iso) - d;
    if (e <= 0 && (!avant || p.iso > avant.iso)) avant = p;
    if (e > 0 && (!apres || p.iso < apres.iso)) apres = p;
  }
  if (avant && d - jour(avant.iso) <= ECART_POIDS_JOURS) return avant.kg;
  if (apres && jour(apres.iso) - d <= ECART_POIDS_JOURS) return apres.kg;
  if (aucune && repli != null && valable(repli)) return repli;
  return null;
}

/** La FTP estimée à une date : 95 % de la meilleure puissance sur 20 min dans les 90 jours qui précèdent (la date comprise). Null sans effort de 20 min dans la fenêtre. */
export function ftpALaDate(efforts: Effort20[], iso: string): number | null {
  const d = jour(iso);
  let meilleur = 0;
  for (const e of efforts) {
    const ecart = d - jour(e.iso);
    if (ecart >= 0 && ecart < FENETRE_FTP_JOURS && Number.isFinite(e.watts) && e.watts > meilleur) meilleur = e.watts;
  }
  return meilleur > 0 ? Math.round(meilleur * PART_FTP) : null;
}

/** Les watts par kilo d'une date (une décimale) : FTP estimée ÷ poids. Null s'il manque l'un des deux. */
export function pointWkg(efforts: Effort20[], pesees: Pesee[], iso: string, poidsProfil?: number | null): PointWkg | null {
  const ftp = ftpALaDate(efforts, iso);
  const poids = poidsALaDate(pesees, iso, poidsProfil);
  if (ftp == null || poids == null) return null;
  return { iso, ftp, poids, wkg: Math.round((ftp / poids) * 100) / 100 };
}

/** Le suivi : un point le 1er de chaque mois, du premier effort à `fin` (les mois sans FTP ou sans poids sont sautés). */
export function suiviWkg(efforts: Effort20[], pesees: Pesee[], fin: string, poidsProfil?: number | null): PointWkg[] {
  if (!efforts.length) return [];
  const premier = efforts.reduce((m, e) => (e.iso < m ? e.iso : m), efforts[0].iso);
  const sortie: PointWkg[] = [];
  let a = +premier.slice(0, 4);
  let m = +premier.slice(5, 7);
  for (;;) {
    const debut = `${a}-${String(m).padStart(2, '0')}-01`;
    if (debut > fin) break;
    // Le point du mois est pris à la fin du mois (ou à `fin`), pour compter les efforts du mois
    const finMois = new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10);
    const p = pointWkg(efforts, pesees, finMois > fin ? fin : finMois, poidsProfil);
    if (p) sortie.push(p);
    m++;
    if (m > 12) {
      m = 1;
      a++;
    }
  }
  return sortie;
}

/** Les pesées d'après les mesures de santé résolues (une valeur par jour, la source la plus prioritaire) : { '2026-11-10': { poids_kg: 58.9 } } → [{ iso, kg }]. */
export function peseesDeMesures(mesures: Record<string, Record<string, number>>): Pesee[] {
  const sortie: Pesee[] = [];
  for (const [iso, m] of Object.entries(mesures)) if (typeof m.poids_kg === 'number') sortie.push({ iso, kg: m.poids_kg });
  return sortie.sort((a, b) => (a.iso < b.iso ? -1 : 1));
}

export interface LigneAnnee extends PointWkg {
  annee: number;
  /** Écart de W/kg avec l'année d'avant (null pour la première année affichée). */
  ecart: number | null;
}

/** Une ligne par année : le dernier point mensuel de l'année (celui de fin d'année, ou le plus récent pour l'année en cours), avec l'écart de W/kg sur l'année d'avant. La plus récente d'abord. */
export function lignesParAnnee(suivi: PointWkg[]): LigneAnnee[] {
  const derniers = new Map<number, PointWkg>();
  for (const p of suivi) derniers.set(+p.iso.slice(0, 4), p);
  const annees = [...derniers.keys()].sort((a, b) => a - b);
  return annees
    .map((a, i) => {
      const p = derniers.get(a) as PointWkg;
      const avant = i > 0 && annees[i - 1] === a - 1 ? (derniers.get(a - 1) as PointWkg) : null;
      return { ...p, annee: a, ecart: avant ? Math.round((p.wkg - avant.wkg) * 100) / 100 : null };
    })
    .reverse();
}
