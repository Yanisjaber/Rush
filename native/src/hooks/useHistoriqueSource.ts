import { useCallback, useState } from 'react';
import { historiqueSourceFait, importerHistoriqueSource, type SourceHistorique } from '@/data/acces/historique-sources';
import { chargerMesures } from '@/stores/mesures-sante';
import { useToastErreur } from '@/stores/toast';

/**
 * L'import de tout l'historique d'une application connectée, pour sa carte dans Connexions : `lancer` (tout relire si `depuisLeDebut`),
 * `lancerSiPasFait` (la première fois seulement : on l'appelle après la première synchro), la progression à afficher et l'état.
 */
export function useHistoriqueSource(source: SourceHistorique, userId: string | null, onFini: () => void) {
  const [enCours, setEnCours] = useState(false);
  const [progres, setProgres] = useState('');
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');
  useToastErreur(erreur);
  useToastErreur(info, 'info');

  const lancer = useCallback(
    async (depuisLeDebut = false) => {
      setEnCours(true);
      setErreur('');
      setInfo('');
      const r = await importerHistoriqueSource(source, (p) => setProgres(`Historique : ${p.etape}${p.total ? ` (${p.faites}/${p.total})` : ''}`), depuisLeDebut);
      setProgres('');
      setEnCours(false);
      if (userId) void chargerMesures(userId);
      onFini();
      if (r.erreur) return setErreur(`${r.erreur} Ce qui est déjà importé reste : relance, ça reprendra là où ça s'est arrêté.`);
      setInfo(r.etapes > 0 ? 'Tout ton historique est importé.' : "Rien de plus à importer.");
    },
    [source, userId, onFini],
  );

  const lancerSiPasFait = useCallback(async () => {
    if (!(await historiqueSourceFait(source))) await lancer(false);
  }, [source, lancer]);

  return { enCours, progres, lancer, lancerSiPasFait };
}
