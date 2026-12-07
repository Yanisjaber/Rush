import { useSyncExternalStore } from 'react';

// Aperçus pour le développement : on voit les écrans d'un compte neuf sur n'importe quel compte, sans rien créer ni modifier en base
// (affichage seulement, perdu à la fermeture de l'app). Rien n'agit si `__DEV__` est faux : aucun effet dans une build TestFlight.
//  - mode : ce que montre l'Accueil (choix des sports, ou compte vide avec ou sans sports) ;
//  - parcours : la session est masquée, l'app montre connexion → inscription → code → bienvenue avec de faux appels serveur.
export type ModeApercu = 'off' | 'onboarding' | 'vide' | 'vide-sans-sport' | 'vide-passe';

interface Etat {
  mode: ModeApercu;
  parcours: boolean;
  /** Les sports « cochés » dans l'aperçu : ceux choisis sur l'écran Bienvenue simulé (par défaut trois sports). */
  sports: string[];
}

const SPORTS_APERCU = ['course', 'velo', 'natation'];
let etat: Etat = { mode: 'off', parcours: false, sports: SPORTS_APERCU };
const ecouteurs = new Set<() => void>();
const abonner = (fn: () => void) => {
  ecouteurs.add(fn);
  return () => {
    ecouteurs.delete(fn);
  };
};
const changer = (suite: Partial<Etat>) => {
  etat = { ...etat, ...suite };
  ecouteurs.forEach((fn) => fn());
};

const ORDRE: ModeApercu[] = ['off', 'onboarding', 'vide', 'vide-sans-sport', 'vide-passe'];

/** Passe au mode suivant de l'Accueil : off → choix des sports → vide (3 sports cochés) → vide sans sport → « Pas maintenant » passé (Accueil sans donnée) → off */
export function modeApercuSuivant(): void {
  changer({ mode: ORDRE[(ORDRE.indexOf(etat.mode) + 1) % ORDRE.length] });
}

export function useApercuDev(): ModeApercu {
  const m = useSyncExternalStore(abonner, () => etat.mode, () => etat.mode);
  return __DEV__ ? m : 'off';
}

/** Après « Continuer » ou « Passer » sur le choix des sports simulé : on enchaîne sur l'Accueil vide, sans rien enregistrer. */
export function apercuApresChoixSports(sports: string[]): void {
  changer({ mode: sports.length ? 'vide' : 'vide-sans-sport', sports });
}

/** Les sports de l'aperçu de l'Accueil neuf (ceux que tu viens de cocher sur l'écran Bienvenue simulé). */
export function useSportsApercu(): string[] {
  return useSyncExternalStore(abonner, () => etat.sports, () => etat.sports);
}

/** « Pas maintenant » sur l'écran Deux pas, en aperçu : on montre l'Accueil sans donnée (rien n'est mémorisé). */
export function quitterApercuAccueil(): void {
  changer({ mode: 'vide-passe' });
}

/** Masque la session : l'app montre le parcours d'un nouveau venu (connexion, inscription, code, bienvenue). */
export function demarrerParcoursDev(): void {
  if (__DEV__) changer({ parcours: true });
}

/** Rend la session réelle. `vers` : l'aperçu de l'Accueil à montrer ensuite (après « Commencer » : le choix des sports). */
export function finirParcoursDev(vers: ModeApercu = 'off'): void {
  changer({ parcours: false, mode: vers });
}

/** Un aperçu de l'Accueil est en cours (développement) : les enregistrements de sports ne doivent rien écrire en base. */
export const apercuAccueilActif = (): boolean => __DEV__ && etat.mode !== 'off';

export const parcoursDevActif = (): boolean => __DEV__ && etat.parcours;

export function useParcoursDev(): boolean {
  const v = useSyncExternalStore(abonner, () => etat.parcours, () => etat.parcours);
  return __DEV__ && v;
}
