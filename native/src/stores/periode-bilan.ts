import { useSyncExternalStore } from 'react';

// La période choisie dans le menu d'année du Bilan (« 2024 » ou « Tout »), gardée tant que l'app n'est pas fermée : on change d'onglet, d'écran ou de sport, elle reste.
// `annee: null` : l'année en cours, quelle qu'elle soit (au Nouvel An, on passe donc à la nouvelle sans rien faire).
export interface PeriodeBilan {
  annee: number | null;
  /** « Tout » : tout l'historique. */
  tout: boolean;
}

let etat: PeriodeBilan = { annee: null, tout: false };
const abonnes = new Set<() => void>();

function changer(suivant: PeriodeBilan): void {
  if (suivant.annee === etat.annee && suivant.tout === etat.tout) return;
  etat = suivant;
  abonnes.forEach((f) => f());
}

/** Une année précise, ou « tout » (l'année reste celle d'avant : en repassant sur une année, on la choisit à nouveau). */
export function choisirPeriode(choix: number | 'tout'): void {
  changer(choix === 'tout' ? { ...etat, tout: true } : { annee: choix, tout: false });
}

/** Revient à « l'année en cours », qui suit le calendrier. */
export function reinitialiserAnnee(): void {
  changer({ ...etat, annee: null });
}

/** La période en ce moment (hors composant : les tests). */
export const lirePeriode = (): PeriodeBilan => etat;

export function usePeriodeBilan(): PeriodeBilan {
  return useSyncExternalStore(
    (rappel) => {
      abonnes.add(rappel);
      return () => abonnes.delete(rappel);
    },
    () => etat,
    () => etat,
  );
}
