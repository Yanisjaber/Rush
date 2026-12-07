import { useSyncExternalStore } from 'react';
import { filtreDeSelection } from '@/data/sports/filtre';
import { famillesDuFiltre } from '@/data/sports/sports-choisis';

// État du menu des sports : les sports proposés et ceux qui sont cochés (un, plusieurs ou aucun = « Tous »). Partagé par tous les écrans
// (on coche « Course » sur l'Accueil, le Calendrier reste sur « Course »).
interface EtatMenu {
  /** Les sports ACTIFS : ceux que l'utilisateur a choisis (tous si aucun choix). Ils composent l'Accueil et peuvent filtrer. */
  familles: string[];
  /** Les cinq sports de base, toujours listés dans le menu ; ceux hors de `familles` y sont grisés. */
  toutes: readonly string[];
  /** Les sports cochés dans le menu ; vide = « Tous ». */
  selection: string[];
  /** Le filtre qui en découle, utilisé par tous les écrans : « tout », « course » ou « course+velo » (voir data/sports/filtre.ts). */
  filtre: string;
}

// Le menu liste toujours les cinq sports de base (Course, Vélo, Natation, Musculation, Autres) ; seuls les sports choisis par l'utilisateur sont actifs
// (décision du 7 déc. 2026), les autres sont grisés. Les choix sont dans ses préférences (user_preferences.sports) : cocher ou décocher
// un sport dans Mes sports met à jour le menu tout de suite. Sans choix, les cinq sont actifs.
export const SPORTS_DU_MENU: readonly string[] = ['course', 'velo', 'natation', 'muscu', 'autre'];

let etat: { familles: string[]; selection: string[] } = { familles: [...SPORTS_DU_MENU], selection: [] };
const ecouteurs = new Set<() => void>();

function abonner(fn: () => void) {
  ecouteurs.add(fn);
  return () => {
    ecouteurs.delete(fn);
  };
}

/** Fixe les sports de la barre (et retire de la sélection ceux qui n'y sont plus). Rien ne bouge si la liste est la même. */
function poserFamilles(familles: string[]) {
  const meme = familles.length === etat.familles.length && familles.every((f, i) => f === etat.familles[i]);
  if (meme) return;
  etat = { familles, selection: etat.selection.filter((f) => familles.includes(f)) };
  ecouteurs.forEach((fn) => fn());
}

/** Après le chargement des données : la barre suit les sports choisis du compte (null = jamais choisis : les cinq sports). */
export function definirSources(_donnees: string[], coches: string[] | null) {
  poserFamilles(famillesDuFiltre(coches));
}

/** L'utilisateur vient de cocher ou décocher un sport dans ses préférences : la barre change tout de suite. */
export function definirSportsCoches(coches: string[]) {
  poserFamilles(famillesDuFiltre(coches));
}

/** Applique la sélection de sports cochés dans le menu (liste vide ou tout coché = « Tous »). Un sport absent de la barre est ignoré. */
export function definirSelection(selection: string[]) {
  const propre = etat.familles.filter((f) => selection.includes(f));
  if (propre.length === etat.selection.length && propre.every((f, i) => f === etat.selection[i])) return;
  etat = { ...etat, selection: propre };
  ecouteurs.forEach((fn) => fn());
}

/** Impose ce seul sport comme filtre (depuis le Coach, par exemple). Un sport absent du menu est ignoré. */
export function imposerFiltre(famille: string) {
  if (!etat.familles.includes(famille)) return;
  definirSelection([famille]);
}

/** Le menu courant : les sports de la barre, la sélection cochée et le filtre qui en découle (« tout », « course » ou « course+velo »). Un sport retiré de la barre sort de la sélection. */
export function useMenu(): EtatMenu {
  const e = useSyncExternalStore(abonner, () => etat, () => etat);
  const selection = e.familles.filter((f) => e.selection.includes(f));
  return { familles: e.familles, toutes: SPORTS_DU_MENU, selection, filtre: filtreDeSelection(selection, e.familles) };
}
