import * as SecureStore from 'expo-secure-store';
import { parcourirAnnees, parcourirPages, type BilanParcours, type Progres } from '../outils/historique-sources';
import { synchroniserIntervals, synchroniserWahoo, synchroniserWhoop, synchroniserWithings } from './api';

// Importer TOUT l'historique des applications connectées : année par année (Intervals.icu, Whoop, Withings), page par page pour Wahoo (qui ne filtre pas par date).
// Une fois par appareil et par application ; si l'import est interrompu (erreur, limite de rythme, appli fermée), il repart de là où il s'est arrêté.
// Relancer ne double rien : les mesures sont une ligne par jour et par source, et les séances déjà dans Rush sont reconnues.

export type SourceHistorique = 'intervals' | 'whoop' | 'withings' | 'wahoo';

/** L'année de départ : un peu avant la naissance de chaque service (les années sans données coûtent un appel presque vide). */
const PREMIERE_ANNEE: Record<Exclude<SourceHistorique, 'wahoo'>, number> = { intervals: 2016, whoop: 2015, withings: 2009 };

const cle = (s: SourceHistorique) => `rush.historique.${s}`;

/** Vrai si tout l'historique de cette application a déjà été importé sur cet appareil. */
export async function historiqueSourceFait(source: SourceHistorique): Promise<boolean> {
  const v = (await SecureStore.getItemAsync(cle(source))) ?? '';
  if (source === 'wahoo') return v === 'fini';
  const annee = Number(v);
  return Number.isFinite(annee) && annee >= new Date().getFullYear() - 1;
}

const appelAnnee = (source: Exclude<SourceHistorique, 'wahoo'>) => (annee: number) => {
  const f = source === 'intervals' ? synchroniserIntervals : source === 'whoop' ? synchroniserWhoop : synchroniserWithings;
  return f(annee).then((r) => ({ erreur: r.erreur }));
};

/** Importe tout l'historique d'une application. `depuisLeDebut` : tout relire au lieu de reprendre. */
export async function importerHistoriqueSource(source: SourceHistorique, onProgres?: (p: Progres) => void, depuisLeDebut = false): Promise<BilanParcours> {
  if (source === 'wahoo') {
    const v = depuisLeDebut ? '' : ((await SecureStore.getItemAsync(cle('wahoo'))) ?? '');
    const depart = v.startsWith('page:') ? Number(v.slice(5)) || 1 : 1;
    const r = await parcourirPages(
      depart,
      async (page) => {
        const rep = await synchroniserWahoo(page);
        return { erreur: rep.erreur, suite: rep.data?.suite === true, page: rep.data?.page ?? page };
      },
      (page) => SecureStore.setItemAsync(cle('wahoo'), `page:${page}`),
      onProgres,
    );
    if (!r.erreur) await SecureStore.setItemAsync(cle('wahoo'), 'fini');
    return r;
  }
  const reprise = depuisLeDebut ? 0 : Number(await SecureStore.getItemAsync(cle(source))) || 0;
  const cetteAnnee = new Date().getFullYear();
  const r = await parcourirAnnees(PREMIERE_ANNEE[source], cetteAnnee, reprise, appelAnnee(source), (annee) => SecureStore.setItemAsync(cle(source), String(annee)), onProgres);
  if (!r.erreur) await SecureStore.setItemAsync(cle(source), String(cetteAnnee));
  return r;
}
