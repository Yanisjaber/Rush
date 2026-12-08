import { useCallback, useEffect, useMemo, useState } from 'react';
import { chargerProfilComplet, enregistrerMesureSante, enregistrerProfil } from '@/data/acces/api';
import { vo2maxAEnregistrer } from '@/data/reglages/vo2max-historique';
import { dateIsoLocale } from '@/data/outils/format';
import { sectionParId, validerSection, valeursDepuis, versPayload, type LigneProfil, type Section } from '@/data/reglages/profil';
import { useAuth } from '@/stores/auth';

type Valeurs = Record<string, string | boolean>;

// Une section du profil (Identité, Physiologie) : chargement, saisie, validation, enregistrement.
// userId vient toujours de la session.
export function useProfilSection(id: string) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const section = useMemo<Section | null>(() => sectionParId(id), [id]);
  const [ligne, setLigne] = useState<LigneProfil | null>(null);
  const [valeurs, setValeurs] = useState<Valeurs>({});
  const [initial, setInitial] = useState('');
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState('');

  const appliquer = useCallback(
    (l: LigneProfil | null) => {
      if (!section) return;
      const v = valeursDepuis(l, section);
      setLigne(l ?? { extras: {} });
      setValeurs(v);
      setInitial(JSON.stringify(v));
    },
    [section],
  );

  useEffect(() => {
    let annule = false;
    (async () => {
      setChargement(true);
      setErreur('');
      if (userId) {
        const r = await chargerProfilComplet(userId);
        if (annule) return;
        if (r.erreur) setErreur(r.erreur);
        else appliquer(r.data);
      }
      if (!annule) setChargement(false);
    })();
    return () => {
      annule = true;
    };
  }, [userId, appliquer]);

  const modifier = useCallback((cle: string, valeur: string | boolean) => {
    setValeurs((v) => ({ ...v, [cle]: valeur }));
    setMessage('');
  }, []);

  const enregistrer = useCallback(async (): Promise<boolean> => {
    if (!section || envoi || !ligne) return false; // sans profil chargé, on n'écrit rien (ça écraserait les vraies valeurs)
    setMessage('');
    setErreur('');
    const { propres, erreurs: e } = validerSection(section, valeurs);
    setErreurs(e);
    if (Object.keys(e).length) return false;
    setEnvoi(true);
    // On relit les extras JUSTE avant d'écrire : ceux chargés à l'ouverture de l'écran sont périmés si la photo de profil a été changée entre-temps
    // (elle écrit `avatar_path` dans les extras) ; les réécrire effacerait le chemin de la photo, qui resterait orpheline dans le stockage.
    const frais = userId ? await chargerProfilComplet(userId) : null;
    if (!frais || frais.erreur || !frais.data) {
      setEnvoi(false);
      setErreur(frais?.erreur || 'Reconnecte-toi puis réessaie.');
      return false;
    }
    const { colonnes, extras } = versPayload(section, propres, frais.data.extras);
    const r = userId ? await enregistrerProfil(userId, colonnes, extras) : { data: null, erreur: 'Reconnecte-toi.' };
    setEnvoi(false);
    if (r.erreur) {
      setErreur(r.erreur);
      return false;
    }
    // Une VO2max qui change est aussi gardée avec sa date du jour (l'historique sert au Coach et au Bilan) ; si cet envoi échoue, le profil, lui, est bien enregistré
    if (userId) for (const m of vo2maxAEnregistrer(frais.data.extras, extras)) void enregistrerMesureSante(userId, dateIsoLocale(), m.metric, m.valeur);
    appliquer(r.data);
    return true;
  }, [section, envoi, valeurs, ligne, userId, appliquer]);

  const sale = initial !== '' && JSON.stringify(valeurs) !== initial;
  return { section, ligne, valeurs, chargement, erreur, erreurs, envoi, message, sale, modifier, enregistrer };
}
