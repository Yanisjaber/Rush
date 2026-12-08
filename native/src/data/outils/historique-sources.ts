// L'import de tout l'historique des applications connectées (Intervals.icu, Whoop, Withings, Wahoo) : comment parcourir les années ou les pages.
// Fonctions pures (le réseau et le stockage sont passés en paramètres) : testables sans téléphone.

export interface Progres {
  /** Ce qui est en cours de lecture : une année (« 2021 ») ou une page (« page 3 »). */
  etape: string;
  faites: number;
  /** Le nombre d'étapes au total, ou null quand on ne le sait pas d'avance (les pages de Wahoo). */
  total: number | null;
}

export interface BilanParcours {
  /** Étapes terminées pendant ce parcours. */
  etapes: number;
  erreur: string;
}

/** Ce qu'une étape renvoie : une erreur lisible, ou rien. */
export type Etape = Promise<{ erreur: string }>;

/**
 * Appelle `appeler(annee)` pour chaque année de `premiere` à `derniere`, de la plus ancienne à la plus récente, et s'arrête à la première erreur.
 * `reprise` : la dernière année déjà terminée (le parcours repart de la suivante). `terminee` est appelée après chaque année PASSÉE (jamais l'année en cours,
 * qui peut encore recevoir des données), pour que le parcours reprenne là où il s'est arrêté s'il est interrompu.
 */
export async function parcourirAnnees(
  premiere: number,
  derniere: number,
  reprise: number,
  appeler: (annee: number) => Etape,
  terminee: (annee: number) => Promise<void>,
  onProgres?: (p: Progres) => void,
): Promise<BilanParcours> {
  const debut = Math.max(premiere, reprise + 1);
  const total = Math.max(0, derniere - debut + 1);
  let etapes = 0;
  for (let annee = debut; annee <= derniere; annee++) {
    onProgres?.({ etape: String(annee), faites: etapes, total });
    const r = await appeler(annee);
    if (r.erreur) return { etapes, erreur: r.erreur };
    etapes++;
    if (annee < derniere) await terminee(annee);
  }
  onProgres?.({ etape: String(derniere), faites: etapes, total });
  return { etapes, erreur: '' };
}

/** Une page d'historique : y a-t-il une suite, et à quelle page reprendre. */
export interface ResultatPage {
  erreur: string;
  suite: boolean;
  page: number;
}

/**
 * Appelle `appeler(page)` page après page (de plus en plus anciennes) tant que le serveur dit qu'il y a une suite.
 * Quand une même page revient `repetitionsMax` fois de suite (des séances de la page ne s'importent jamais : doublon, sport ignoré),
 * on passe à la suivante au lieu de tourner en rond. `page` est notée après chaque page pour reprendre en cas d'interruption.
 */
export async function parcourirPages(
  depart: number,
  appeler: (page: number) => Promise<ResultatPage>,
  noter: (page: number) => Promise<void>,
  onProgres?: (p: Progres) => void,
  repetitionsMax = 4,
  pagesMax = 1000,
): Promise<BilanParcours> {
  let page = Math.max(1, depart);
  let repetitions = 0;
  let etapes = 0;
  while (etapes < pagesMax) {
    onProgres?.({ etape: `page ${page}`, faites: etapes, total: null });
    const r = await appeler(page);
    if (r.erreur) return { etapes, erreur: r.erreur };
    etapes++;
    if (!r.suite) return { etapes, erreur: '' };
    if (r.page === page) {
      repetitions++;
      if (repetitions >= repetitionsMax) {
        page = page + 1; // cette page a des séances qui ne s'importeront pas : on avance
        repetitions = 0;
      }
    } else {
      page = r.page;
      repetitions = 0;
    }
    await noter(page);
  }
  return { etapes, erreur: '' };
}
