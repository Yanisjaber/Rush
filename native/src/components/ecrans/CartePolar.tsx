import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { ouvrirAutorisation } from '@/data/acces/ouvrir-autorisation';
import { deconnecterPolar, preparerConnexionPolar, synchroniserPolar, type ConnexionPolar } from '@/data/acces/api';
import { RETOUR_APP_POLAR, lireRetourPolar, messageErreurPolar } from '@/data/acces/polar-oauth';
import { useToastErreur } from '@/stores/toast';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La carte Polar de la feuille des Connexions : connecter (Polar Flow s'ouvre, puis le lien profond rush://polar ramène dans l'app), synchroniser, déconnecter.
// Polar ne donne que les 30 derniers jours : la phrase de la source le dit déjà (data/connexions/sources.ts).
const texteDate = (iso: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

interface Props {
  polar: ConnexionPolar | null;
  /** Relit la connexion (après une connexion, une synchro ou une déconnexion). */
  onChange: () => void;
}

export function CartePolar({ polar, onChange }: Props) {
  const p = usePalette();
  const [enCours, setEnCours] = useState(false);
  const [info, setInfo] = useState('');
  useToastErreur(info, 'info');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);

  const surChangement = useRef(onChange);
  surChangement.current = onChange;
  const traiterRetour = useRef<(url: string | null | undefined) => void>(() => {});
  // Retour de Polar par le lien profond (rush://polar?polar_connected=1 ou ?polar_error=…)
  useEffect(() => {
    const traiter = (url: string | null | undefined) => {
      const r = lireRetourPolar(url);
      if (!r) return;
      setEnCours(false);
      if (r.connecte) {
        setErreur('');
        setInfo('Polar est connecté. Lance la synchro pour importer tes séances.');
        surChangement.current();
      } else if (r.erreur) {
        setInfo('');
        setErreur(messageErreurPolar(r.erreur));
      }
    };
    traiterRetour.current = traiter;
    const abonnement = Linking.addEventListener('url', ({ url }) => traiter(url));
    void Linking.getInitialURL().then(traiter);
    return () => abonnement.remove();
  }, []);

  const connecter = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await preparerConnexionPolar();
    if (!r.data) {
      setEnCours(false);
      return setErreur(r.erreur);
    }
    try {
      traiterRetour.current(await ouvrirAutorisation(r.data, RETOUR_APP_POLAR));
    } catch {
      setErreur("Impossible d'ouvrir Polar.");
    }
    setEnCours(false);
  };

  const synchroniser = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await synchroniserPolar();
    setEnCours(false);
    if (!r.data) return setErreur(r.erreur);
    const { ajoutees, doublons, lus } = r.data;
    setInfo(ajoutees > 0 ? `${ajoutees} séance${ajoutees > 1 ? 's' : ''} importée${ajoutees > 1 ? 's' : ''}.${doublons > 0 ? ` ${doublons} déjà dans Rush.` : ''}` : lus === 0 ? 'Polar n\'a aucune séance sur les 30 derniers jours.' : 'Tout était déjà dans Rush.');
    onChange();
  };

  const deconnecter = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await deconnecterPolar();
    setEnCours(false);
    if (r.erreur) return setErreur(r.erreur);
    setInfo('Polar déconnecté. Ses séances ont été retirées de Rush.');
    onChange();
  };

  return (
    <View style={{ gap: espace.e3 }}>
      {polar ? <Text style={[typo.petit, { color: polar.last_sync_status === 'error' ? p.danger : p.texteMuet }]}>{polar.last_sync_status === 'error' ? 'Dernière synchro en erreur' : polar.last_sync_at ? `Dernière synchro : ${texteDate(polar.last_sync_at)}` : 'Pas encore synchronisé'}</Text> : null}
      {enCours ? <ActivityIndicator color={p.texteDoux} /> : null}
      {polar ? (
        <>
          <Bouton onPress={() => void synchroniser()} disabled={enCours}>
            Synchroniser Polar
          </Bouton>
          <Bouton variante="discret" onPress={() => void deconnecter()} disabled={enCours}>
            Déconnecter
          </Bouton>
        </>
      ) : (
        <Bouton onPress={() => void connecter()} disabled={enCours}>
          Connecter Polar
        </Bouton>
      )}
    </View>
  );
}
