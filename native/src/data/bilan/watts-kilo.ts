// Le suivi des watts par kilo dans le temps : le poids et la FTP de chaque époque. Fonctions pures, sans réseau ni écran.
// - Le poids d'une date : la pesée la plus proche AVANT cette date (jusqu'à 60 jours), sinon la première pesée d'après, sinon le poids du profil.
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

/** Le poids (kg) à une date. `repli` = le poids du profil, utilisé quand aucune pesée ne convient. Null sans aucun poids valable. */
export function poidsALaDate(pesees: Pesee[], iso: string, repli?: number | null): number | null {
  const d = jour(iso);
  let avant: Pesee | null = null;
  let apres: Pesee | null = null;
  for (const p of pesees) {
    if (!valable(p.kg)) continue;
    const e = jour(p.iso) - d;
    if (e <= 0 && (!avant || p.iso > avant.iso)) avant = p;
    if (e > 0 && (!apres || p.iso < apres.iso)) apres = p;
  }
  if (avant && d - jour(avant.iso) <= ECART_POIDS_JOURS) return avant.kg;
  if (apres) return apres.kg;
  if (avant) return avant.kg;
  return repli != null && valable(repli) ? repli : null;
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
