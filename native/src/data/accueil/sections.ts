import type { Taille } from '../types.ts';
import { solitaires } from './grille.ts';

// Les sections de l'accueil : les widgets sont rangés par sujet, chaque section a un titre et un lien vers son écran.
// L'ordre des sections est fixe ; à l'intérieur d'une section, c'est l'ordre choisi par l'utilisateur (voir `regrouper`).
// Un widget glissé hors de sa section retombe donc dans sa section (la liste enregistrée est toujours rangée par section :
// ce qu'on règle en mode édition est ce qu'on voit à l'accueil).
export type CleSection = 'cles' | 'avenir' | 'semaine' | 'performance' | 'forme';
export type CheminSection = '/calendrier' | '/bilan' | '/sante';

export interface Section {
  cle: CleSection;
  /** Null : pas de titre (les chiffres clés ouvrent l'écran sans en-tête). */
  titre: string | null;
  lien: { nom: string; chemin: CheminSection } | null;
}

export const SECTIONS: readonly Section[] = [
  { cle: 'cles', titre: null, lien: null },
  { cle: 'avenir', titre: "Aujourd'hui et à venir", lien: { nom: 'Calendrier', chemin: '/calendrier' } },
  { cle: 'semaine', titre: 'Cette semaine', lien: { nom: 'Bilan', chemin: '/bilan' } },
  { cle: 'performance', titre: 'Performance', lien: { nom: 'Bilan', chemin: '/bilan' } },
  { cle: 'forme', titre: 'Forme et charge', lien: { nom: 'Santé', chemin: '/sante' } },
];

const RANG = new Map<CleSection, number>(SECTIONS.map((s, i) => [s.cle, i]));

/** La section de chaque widget. Un widget absent d'ici tombe dans « Performance » (le test du registre en exige un pour chacun). */
export const SECTION_DU_WIDGET: Readonly<Record<string, CleSection>> = {
  chiffrescles: 'cles',

  aujourdhui: 'avenir',
  seancedujour: 'avenir',
  objectif: 'avenir',
  hyroxdossard: 'avenir',
  avenir: 'avenir',
  programmes: 'avenir',

  semaine: 'semaine',
  volume: 'semaine',
  kmhebdo: 'semaine',
  kmvelo: 'semaine',
  denivele: 'semaine',
  natvolume: 'semaine',
  natmois: 'semaine',
  kmski: 'semaine',
  deniveleski: 'semaine',
  hyroxhebdo: 'semaine',
  tonnage: 'semaine',
  regularite: 'semaine',
  dernieres: 'semaine',

  predictions: 'performance',
  efficacite: 'performance',
  zonesallure: 'performance',
  meilleures: 'performance',
  puissance: 'performance',
  ftp: 'performance',
  zonespuissance: 'performance',
  wattscardio: 'performance',
  natcourbe: 'performance',
  natrythmes: 'performance',
  natprepa: 'performance',
  natallure: 'performance',
  natlongue: 'performance',
  skisurfaces: 'performance',
  skiintensite: 'performance',
  skiprepa: 'performance',
  meilleuresski: 'performance',
  records: 'performance',
  groupes: 'performance',
  hyroxtest: 'performance',
  hyroxallure: 'performance',
  hyroxgains: 'performance',
  hyroxevolution: 'performance',
  hyroxrunsstations: 'performance',
  hyroxderive: 'performance',

  charge: 'forme',
  forme: 'forme',
  progression: 'forme',
  chargemuscu: 'forme',
  chargeforce: 'forme',
};

/** La section d'un widget (propriétés propres seulement : `constructor` ou `__proto__` ne sont pas des widgets). */
export function sectionDe(id: string): CleSection {
  return Object.hasOwn(SECTION_DU_WIDGET, id) ? SECTION_DU_WIDGET[id] : 'performance';
}

const rangDe = (id: string): number => RANG.get(sectionDe(id)) ?? 0;

/**
 * Range une liste par section, dans l'ordre fixe des sections, en gardant l'ordre de départ à l'intérieur de chacune
 * (tri stable, écrit à la main : on ne dépend pas du moteur JavaScript). Renvoie une copie ; deux passages donnent le même résultat.
 */
export function regrouper<T extends { id: string }>(liste: readonly T[]): T[] {
  return liste
    .map((w, i) => ({ w, i, rang: rangDe(w.id) }))
    .sort((a, b) => a.rang - b.rang || a.i - b.i)
    .map((x) => x.w);
}

/**
 * Pour une composition AUTOMATIQUE (jamais pour une liste choisie par l'utilisateur) : range par section, puis passe en M toute tuile S
 * restée seule sur sa ligne dans sa section (une orpheline centrée jurerait au milieu d'une page rangée par paires). Renvoie une copie.
 */
export function rangerParDefaut<T extends { id: string; taille: Taille }>(liste: readonly T[]): T[] {
  return decouper(liste).flatMap((s) => s.widgets.map((w, i) => (s.seuls[i] ? { ...w, taille: 'm' as Taille } : { ...w })));
}

export interface SectionRemplie<T> {
  section: Section;
  widgets: T[];
  /** Pour chaque widget : est-ce un S seul sur sa ligne (centré) ? Calculé section par section : un titre coupe la ligne. */
  seuls: boolean[];
}

/** Découpe une liste (déjà rangée ou non) en sections non vides, dans l'ordre des sections. */
export function decouper<T extends { id: string; taille: Taille }>(liste: readonly T[]): SectionRemplie<T>[] {
  const rangee = regrouper(liste);
  return SECTIONS.map((section) => {
    const widgets = rangee.filter((w) => sectionDe(w.id) === section.cle);
    return { section, widgets, seuls: solitaires(widgets.map((w) => w.taille)) };
  }).filter((s) => s.widgets.length > 0);
}
