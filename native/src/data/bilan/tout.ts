// Bilan, période « Tout » : les mêmes lectures que pour une année, mais sur tout l'historique (de la première séance à aujourd'hui).
// Fonctions pures. Résumé : cumul continu. Rythme : par année, par mois, régularité en semaines, semaine type.
import { estMoyenne, poidsCumul, valeurCumul, type ActiviteBilan, type MetriqueCumul } from './bilan.ts';
import { intensiteDeCharge } from './synthese.ts';

const dateIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dateDe = (iso: string) => new Date(`${iso}T12:00:00`);
const lundiDe = (d: Date) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};
const joursEntre = (a: Date, b: Date) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);

/** Toutes les activités jusqu'à aujourd'hui (celles datées d'avant 2000 sont des erreurs de date). */
export function activitesTout(acts: ActiviteBilan[], maintenant: Date = new Date()): ActiviteBilan[] {
  const fin = dateIso(maintenant);
  return acts.filter((a) => a.iso >= '2000-01-01' && a.iso <= fin);
}

/** Le nombre de jours depuis la première activité (aujourd'hui compris) ; 0 sans activité. */
export function joursDepuisDebut(acts: ActiviteBilan[], maintenant: Date = new Date()): number {
  if (!acts.length) return 0;
  const debut = acts.reduce((m, a) => (a.iso < m ? a.iso : m), acts[0].iso);
  return joursEntre(dateDe(debut), maintenant) + 1;
}

const ajoute = (acts: ActiviteBilan[], cle: (a: ActiviteBilan) => number, n: number, mesure: MetriqueCumul): number[] => {
  const v = new Array(n).fill(0);
  const p = new Array(n).fill(0);
  for (const a of acts) {
    const i = cle(a);
    if (i < 0 || i >= n) continue;
    v[i] += valeurCumul(a, mesure);
    p[i] += poidsCumul(a, mesure);
  }
  return estMoyenne(mesure) ? v.map((x, i) => (p[i] > 0 ? x / p[i] : 0)) : v;
};

/** Les années de la première activité à l'année en cours, de la plus ancienne à la plus récente. */
export function anneesDuDebut(acts: ActiviteBilan[], maintenant: Date = new Date()): number[] {
  const fin = maintenant.getFullYear();
  const debut = acts.length ? Math.min(fin, ...acts.map((a) => Number(a.iso.slice(0, 4)))) : fin;
  return Array.from({ length: fin - debut + 1 }, (_, i) => debut + i);
}

/** La mesure choisie pour chaque année (une valeur par année de `annees`). */
export function valeursParAnnee(acts: ActiviteBilan[], annees: number[], mesure: MetriqueCumul): number[] {
  const premiere = annees[0];
  return ajoute(acts, (a) => Number(a.iso.slice(0, 4)) - premiere, annees.length, mesure);
}

/** La mesure choisie pour chaque mois, du mois de `annees[0]` (janvier) jusqu'au mois en cours ; `mois[i]` donne l'année et le mois (0 à 11) de la valeur i. */
export function valeursParMoisTout(acts: ActiviteBilan[], annees: number[], mesure: MetriqueCumul, maintenant: Date = new Date()): { mois: { annee: number; mois: number }[]; valeurs: number[] } {
  const premiere = annees[0];
  const n = (maintenant.getFullYear() - premiere) * 12 + maintenant.getMonth() + 1;
  const valeurs = ajoute(acts, (a) => (Number(a.iso.slice(0, 4)) - premiere) * 12 + Number(a.iso.slice(5, 7)) - 1, n, mesure);
  return { mois: Array.from({ length: n }, (_, i) => ({ annee: premiere + Math.floor(i / 12), mois: i % 12 })), valeurs };
}

/** La moyenne par jour de la semaine (lundi → dimanche) sur tout l'historique : le total de ce jour divisé par le nombre de ces jours écoulés depuis la première activité. */
export function moyennesParJourSemaineTout(acts: ActiviteBilan[], mesure: MetriqueCumul, maintenant: Date = new Date()): number[] {
  const totaux = new Array(7).fill(0);
  const poids = new Array(7).fill(0);
  for (const a of acts) {
    const j = (dateDe(a.iso).getDay() + 6) % 7;
    totaux[j] += valeurCumul(a, mesure);
    poids[j] += poidsCumul(a, mesure);
  }
  if (estMoyenne(mesure)) return totaux.map((t, i) => (poids[i] > 0 ? t / poids[i] : 0));
  if (!acts.length) return totaux;
  const debut = dateDe(acts.reduce((m, a) => (a.iso < m ? a.iso : m), acts[0].iso));
  const nombre = new Array(7).fill(0);
  const fin = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate(), 12);
  for (const d = new Date(debut); d <= fin; d.setDate(d.getDate() + 1)) nombre[(d.getDay() + 6) % 7]++;
  return totaux.map((t, i) => (nombre[i] ? t / nombre[i] : 0));
}

/** Le cumul de la mesure semaine après semaine (une valeur à chaque lundi, de la première activité à aujourd'hui) : la courbe qui monte sur toute la vie. */
export function cumulContinu(acts: ActiviteBilan[], mesure: MetriqueCumul, maintenant: Date = new Date()): { dates: string[]; valeurs: number[] } {
  if (!acts.length) return { dates: [], valeurs: [] };
  const tries = [...acts].sort((a, b) => (a.iso < b.iso ? -1 : 1));
  const lundi0 = lundiDe(dateDe(tries[0].iso));
  const fin = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate(), 12);
  const dates: string[] = [];
  const valeurs: number[] = [];
  let cumul = 0;
  let k = 0;
  // Le point d'une semaine compte tout ce qui s'est passé jusqu'à son dimanche (ou jusqu'à aujourd'hui pour la dernière)
  for (const d = new Date(lundi0); d <= fin; d.setDate(d.getDate() + 7)) {
    const dimanche = new Date(d);
    dimanche.setDate(d.getDate() + 6);
    const limite = dimanche < fin ? dateIso(dimanche) : dateIso(fin);
    while (k < tries.length && tries[k].iso <= limite) cumul += valeurCumul(tries[k++], mesure);
    dates.push(dimanche < fin ? dateIso(dimanche) : dateIso(fin));
    valeurs.push(cumul);
  }
  return { dates, valeurs };
}

export interface CaseSemaine {
  /** Sport dominant de la semaine (null : semaine sans séance, ou hors de la période). */
  famille: string | null;
  intensite: number; // 0 à 3
  vide: boolean; // semaine hors de la période (avant la première activité ou à venir)
  /** Le lundi de la semaine, son nombre de séances et sa charge (pour le détail quand on la touche). */
  iso: string;
  seances: number;
  charge: number;
}

export interface LigneSemaines {
  annee: number;
  /** 53 cases : les lundis de l'année (la dernière est vide les années à 52 lundis). */
  cases: CaseSemaine[];
  /** Semaines avec au moins une séance. */
  actives: number;
}

// Charge d'une semaine → intensité : trois fois plus de charge qu'une journée (40 / 80 pour un jour)
const intensiteSemaine = (charge: number): number => intensiteDeCharge(charge / 3);

/** La régularité semaine par semaine : une ligne par année, une case par semaine (par son lundi), le sport dominant en couleur et la charge en force. */
export function regulariteSemaines(acts: ActiviteBilan[], annees: number[], maintenant: Date = new Date()): { lignes: LigneSemaines[]; semainesActives: number; semaines: number; serieRecord: number; serieEnCours: number } {
  const parSemaine = new Map<string, { familles: Map<string, number>; seances: number; charge: number }>();
  for (const a of acts) {
    const cle = dateIso(lundiDe(dateDe(a.iso)));
    const s = parSemaine.get(cle) ?? { familles: new Map<string, number>(), seances: 0, charge: 0 };
    const c = a.tss > 0 ? a.tss : Math.round((a.duree_min / 60) * 35); // sans TSS : estimation par la durée
    s.familles.set(a.famille, (s.familles.get(a.famille) ?? 0) + c);
    s.seances++;
    s.charge += c;
    parSemaine.set(cle, s);
  }
  const debut = acts.length ? acts.reduce((m, a) => (a.iso < m ? a.iso : m), acts[0].iso) : dateIso(maintenant);
  const lundiDebut = dateIso(lundiDe(dateDe(debut)));
  const lundiFin = dateIso(lundiDe(maintenant));
  const lignes: LigneSemaines[] = annees.map((annee) => {
    const cases: CaseSemaine[] = [];
    let actives = 0;
    // Les lundis de l'année : le premier lundi de janvier, puis de 7 en 7 jours tant qu'on reste dans l'année
    const d = new Date(annee, 0, 1, 12);
    d.setDate(d.getDate() + ((8 - d.getDay()) % 7));
    for (; d.getFullYear() === annee; d.setDate(d.getDate() + 7)) {
      const iso = dateIso(d);
      const s = parSemaine.get(iso);
      if (iso < lundiDebut || iso > lundiFin) cases.push({ famille: null, intensite: 0, vide: true, iso, seances: 0, charge: 0 });
      else if (!s) cases.push({ famille: null, intensite: 0, vide: false, iso, seances: 0, charge: 0 });
      else {
        const [famille] = [...s.familles.entries()].sort((x, y) => y[1] - x[1])[0];
        cases.push({ famille, intensite: intensiteSemaine(s.charge), vide: false, iso, seances: s.seances, charge: s.charge });
        actives++;
      }
    }
    while (cases.length < 53) cases.push({ famille: null, intensite: 0, vide: true, iso: '', seances: 0, charge: 0 });
    return { annee, cases, actives };
  });
  // Les séries de semaines d'affilée (une semaine compte dès qu'elle a une séance)
  let serieRecord = 0;
  let courante = 0;
  let semaines = 0;
  const l = dateDe(lundiDebut);
  const fin = dateDe(lundiFin);
  const actifs: boolean[] = [];
  for (; l <= fin; l.setDate(l.getDate() + 7)) {
    const actif = parSemaine.has(dateIso(l));
    actifs.push(actif);
    semaines++;
    courante = actif ? courante + 1 : 0;
    serieRecord = Math.max(serieRecord, courante);
  }
  // La semaine en cours n'est pas finie : si elle est vide, la série tient encore grâce à la précédente
  let i = actifs.length - 1;
  if (i >= 0 && !actifs[i]) i--;
  let serieEnCours = 0;
  while (i >= 0 && actifs[i]) {
    serieEnCours++;
    i--;
  }
  return { lignes, semainesActives: actifs.filter(Boolean).length, semaines, serieRecord, serieEnCours };
}
