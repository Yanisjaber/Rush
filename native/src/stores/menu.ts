import { useSyncExternalStore } from 'react';
import { filtreDeSelection } from '@/data/sports/filtre';
import * as SecureStore from 'expo-secure-store';
import { apercuAccueilActif } from '@/stores/apercu-dev';
import { ajouterAuFiltre } from '@/data/accueil/menu';
import { cleFiltreMemoire, ecrireFiltre, lireFiltre } from '@/data/sports/filtre-memoire';
import { selectionDeDepart } from '@/data/sports/sports-choisis';

// État du menu des sports : les sports proposés et ceux qui sont cochés (un, plusieurs ou aucun = « Tous »). Partagé par tous les écrans
// (on coche « Course » sur l'Accueil, le Calendrier reste sur « Course »).
interface EtatMenu {
  familles: string[];
  /** Les sports cochés dans le menu ; vide = « Tous ». */
  selection: string[];
  /** Le filtre qui en découle, utilisé par tous les écrans : « tout », « course » ou « course+velo » (voir data/sports/filtre.ts). */
  filtre: string;
}

// Les sports du menu sont fixes (décision du 9 nov. 2026) : Course, Vélo, Natation, Musculation et Autres (ski, rando, tennis…), pour tout le monde.
// Plus de « + » pour en ajouter ou en retirer. Les sports cochés dans le compte et ceux que les séances révèlent ne changent plus le menu.
export const SPORTS_DU_MENU: readonly string[] = ['course', 'velo', 'natation', 'muscu', 'autre'];

let etat: { familles: string[]; selection: string[] } = { familles: [...SPORTS_DU_MENU], selection: [] };
const ecouteurs = new Set<() => void>();

function abonner(fn: () => void) {
  ecouteurs.add(fn);
  return () => {
    ecouteurs.delete(fn);
  };
}

// Le filtre par sport se SOUVIENT de ton dernier réglage (décision du 7 déc. 2026) : il est écrit sur le téléphone à chaque changement (une clé par compte,
// rien en base) et relu à chaque ouverture de l'app. Tout premier lancement (rien d'écrit) : il démarre sur les sports choisis du compte
// (vélo et course choisis → le filtre montre vélo et course). Quand tu changes tes sports dans Mes sports, il se recale sur eux.
// Le menu reste libre : on peut changer le filtre à tout moment.
let departPour: string | null = null; // le compte dont le filtre est déjà initialisé (une seule fois par ouverture de l'app)
let version = 0; // monte à chaque changement : une lecture lente de la mémoire ne doit pas écraser ce que l'utilisateur vient de régler

function memoriser() {
  if (!departPour || apercuAccueilActif()) return; // pendant un aperçu de développement, ton vrai filtre enregistré n'est pas touché
  void SecureStore.setItemAsync(cleFiltreMemoire(departPour), ecrireFiltre(etat.selection)).catch(() => {});
}

/** Après le chargement des données : au premier chargement d'un compte, on relit son dernier filtre ; sinon (jamais réglé), ses sports choisis. */
export function definirSources(_donnees: string[], coches: string[] | null, userId: string | null = null) {
  if (!userId || departPour === userId) return;
  departPour = userId;
  const vue = version;
  const parDefaut = selectionDeDepart(coches);
  SecureStore.getItemAsync(cleFiltreMemoire(userId))
    .then((brut) => {
      if (departPour !== userId || version !== vue) return; // changé entre-temps (autre compte, ou réglage de l'utilisateur)
      definirSelection(lireFiltre(brut, etat.familles) ?? parDefaut);
    })
    .catch(() => {
      if (departPour === userId && version === vue) definirSelection(parDefaut);
    });
}

/** L'utilisateur vient de cocher ou décocher un sport dans ses préférences : le filtre se recale sur ses sports. */
export function definirSportsCoches(coches: string[]) {
  definirSelection(selectionDeDepart(coches));
}

/** À la déconnexion : le prochain compte repart de ses propres sports (la mémoire du compte qui part reste sur le téléphone). */
export function reinitialiserDepartFiltre() {
  departPour = null;
  version++;
  etat = { ...etat, selection: [] };
  ecouteurs.forEach((fn) => fn());
}

/** Applique la sélection de sports cochés dans le menu (liste vide ou tout coché = « Tous »). Un sport absent de la barre est ignoré. */
export function definirSelection(selection: string[]) {
  let propre = etat.familles.filter((f) => selection.includes(f));
  if (propre.length === etat.familles.length) propre = []; // tous les sports cochés = « Tous »
  if (propre.length === etat.selection.length && propre.every((f, i) => f === etat.selection[i])) return;
  version++;
  etat = { ...etat, selection: propre };
  memoriser();
  ecouteurs.forEach((fn) => fn());
}

/** Le coach envoie sur un sport : il s'ajoute au filtre sans retirer les autres (voir ajouterAuFiltre). Un sport absent du menu est ignoré. */
export function imposerFiltre(famille: string) {
  if (!etat.familles.includes(famille)) return;
  definirSelection(ajouterAuFiltre(etat.selection, famille));
}

/** Le menu courant : les sports de la barre, la sélection cochée et le filtre qui en découle (« tout », « course » ou « course+velo »). Un sport retiré de la barre sort de la sélection. */
export function useMenu(): EtatMenu {
  const e = useSyncExternalStore(abonner, () => etat, () => etat);
  const selection = e.familles.filter((f) => e.selection.includes(f));
  return { familles: e.familles, selection, filtre: filtreDeSelection(selection, e.familles) };
}
