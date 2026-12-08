import { useEffect, useMemo, useState } from 'react';
import { chargerEfforts20, chargerPeseesHistorique, chargerProfil } from '@/data/acces/api';
import { resoudreMesures } from '@/data/sante/sante-catalogue';
import { lignesParAnnee, peseesDeMesures, suiviWkg, type Effort20, type LigneAnnee, type Pesee, type PointWkg } from '@/data/bilan/watts-kilo';
import { dateIsoLocale } from '@/data/outils/format';
import { useAuth } from '@/stores/auth';
import { auChangementDEcarts, useVersionEcarts } from '@/stores/ecarts';

// Le suivi des watts par kilo : toutes tes pesées, tes meilleurs 20 minutes de chaque année (pour estimer la FTP à chaque époque) et ton poids du profil.
// Chargé quand `actif` passe à vrai, puis gardé cinq minutes. Le calcul (un point par mois, une ligne par année) est dans data/bilan/watts-kilo.ts.
const DUREE_CACHE = 5 * 60 * 1000;
interface Donnees {
  userId: string;
  pesees: Pesee[];
  efforts: Effort20[];
  poidsProfil: number | null;
  a: number;
}
let cache: Donnees | null = null;
auChangementDEcarts(() => {
  cache = null; // une sortie écartée change la FTP estimée : on relit
});

export interface SuiviWattsKilo {
  pesees: Pesee[];
  suivi: PointWkg[];
  annees: LigneAnnee[];
  chargement: boolean;
  erreur: string;
}

export function useWattsKilo(actif: boolean): SuiviWattsKilo {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [donnees, setDonnees] = useState<Donnees | null>(cache && cache.userId === userId ? cache : null);
  const versionEcarts = useVersionEcarts();
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (!actif || !userId) return;
    if (cache && cache.userId === userId && Date.now() - cache.a < DUREE_CACHE) {
      setDonnees(cache);
      return;
    }
    let annule = false;
    void (async () => {
      try {
        setChargement(true);
        const [l, profil] = await Promise.all([chargerPeseesHistorique(userId), chargerProfil(userId)]);
        if (annule) return;
        if (!l.data) {
          setErreur(l.erreur);
          return;
        }
        const pesees = peseesDeMesures(resoudreMesures(l.data));
        // Les années à charger : de la première pesée (moins un an : la FTP regarde 90 jours en arrière) à aujourd'hui
        const anneeFin = new Date().getFullYear();
        const anneeDebut = Math.max(2010, (pesees.length ? +pesees[0].iso.slice(0, 4) : anneeFin) - 1);
        const e = await chargerEfforts20(Array.from({ length: anneeFin - anneeDebut + 1 }, (_, i) => anneeDebut + i));
        if (annule) return;
        if (!e.data) {
          setErreur(e.erreur);
          return;
        }
        cache = { userId, pesees, efforts: e.data, poidsProfil: profil.data?.weight ?? null, a: Date.now() };
        setErreur('');
        setDonnees(cache);
      } catch {
        if (!annule) setErreur('Impossible de calculer tes watts par kilo.');
      } finally {
        if (!annule) setChargement(false);
      }
    })();
    return () => {
      annule = true;
    };
  }, [actif, userId, versionEcarts]);

  const ici = donnees && donnees.userId === userId ? donnees : null;
  const suivi = useMemo(() => (ici ? suiviWkg(ici.efforts, ici.pesees, dateIsoLocale(new Date()), ici.poidsProfil) : []), [ici]);
  const annees = useMemo(() => lignesParAnnee(suivi), [suivi]);
  return { pesees: ici?.pesees ?? [], suivi, annees, chargement, erreur };
}
