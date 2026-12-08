import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { ouvrirAutorisation } from '@/data/acces/ouvrir-autorisation';
import { deconnecterWahoo, preparerConnexionWahoo, synchroniserWahoo, type ConnexionWahoo } from '@/data/acces/api';
import { RETOUR_APP_WAHOO, lireRetourWahoo, messageErreurWahoo } from '@/data/acces/wahoo-oauth';
import { useHistoriqueSource } from '@/hooks/useHistoriqueSource';
import { useToastErreur } from '@/stores/toast';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La carte Wahoo de la feuille des Connexions : connecter (Wahoo s'ouvre, puis le lien profond rush://wahoo ramène dans l'app), synchroniser, déconnecter.
const texteDate = (iso: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

interface Props {
  wahoo: ConnexionWahoo | null;
  /** Relit la connexion (après une connexion, une synchro ou une déconnexion). */
  onChange: () => void;
}

export function CarteWahoo({ wahoo, onChange }: Props) {
  const p = usePalette();
  const [enCours, setEnCours] = useState(false);
  const [info, setInfo] = useState('');
  useToastErreur(info, 'info');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);
  // Tout l'historique : proposé après la première synchro, puis à la demande (bouton « Réimporter »)
  const historique = useHistoriqueSource('wahoo', null, onChange);

  const surChangement = useRef(onChange);
  surChangement.current = onChange;
  const traiterRetour = useRef<(url: string | null | undefined) => void>(() => {});
  // Retour de Wahoo par le lien profond (rush://wahoo?wahoo_connected=1 ou ?wahoo_error=…)
  useEffect(() => {
    const traiter = (url: string | null | undefined) => {
      const r = lireRetourWahoo(url);
      if (!r) return;
      setEnCours(false);
      if (r.connecte) {
        setErreur('');
        setInfo('Wahoo est connecté. Lance la synchro pour importer tes séances.');
        surChangement.current();
      } else if (r.erreur) {
        setInfo('');
        setErreur(messageErreurWahoo(r.erreur));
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
    const r = await preparerConnexionWahoo();
    if (!r.data) {
      setEnCours(false);
      return setErreur(r.erreur);
    }
    try {
      traiterRetour.current(await ouvrirAutorisation(r.data, RETOUR_APP_WAHOO));
    } catch {
      setErreur("Impossible d'ouvrir Wahoo.");
    }
    setEnCours(false);
  };

  const synchroniser = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await synchroniserWahoo();
    setEnCours(false);
    if (!r.data) return setErreur(r.erreur);
    const { ajoutees, doublons, lus } = r.data;
    setInfo(ajoutees > 0 ? `${ajoutees} séance${ajoutees > 1 ? 's' : ''} importée${ajoutees > 1 ? 's' : ''}.${doublons > 0 ? ` ${doublons} déjà dans Rush.` : ''}` : lus === 0 ? "Wahoo n'a aucune séance récente (seules celles enregistrées par un appareil Wahoo sont partagées)." : 'Tout était déjà dans Rush.');
    onChange();
    await historique.lancerSiPasFait();
  };

  const deconnecter = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await deconnecterWahoo();
    setEnCours(false);
    if (r.erreur) return setErreur(r.erreur);
    setInfo('Wahoo déconnecté. Ses séances ont été retirées de Rush.');
    onChange();
  };

  return (
    <View style={{ gap: espace.e3 }}>
      {wahoo ? <Text style={[typo.petit, { color: wahoo.last_sync_status === 'error' ? p.danger : p.texteMuet }]}>{wahoo.last_sync_status === 'error' ? 'Dernière synchro en erreur' : wahoo.last_sync_at ? `Dernière synchro : ${texteDate(wahoo.last_sync_at)}` : 'Pas encore synchronisé'}</Text> : null}
      {historique.progres ? <Text style={[typo.petit, { color: p.texteDoux }]}>{historique.progres}</Text> : null}
      {enCours || historique.enCours ? <ActivityIndicator color={p.texteDoux} /> : null}
      {wahoo ? (
        <>
          <Bouton onPress={() => void synchroniser()} disabled={enCours || historique.enCours}>
            Synchroniser
          </Bouton>
          <Bouton variante="discret" onPress={() => void historique.lancer(true)} disabled={enCours || historique.enCours}>
            Réimporter tout l'historique
          </Bouton>
          <Bouton variante="discret" onPress={() => void deconnecter()} disabled={enCours || historique.enCours}>
            Déconnecter
          </Bouton>
        </>
      ) : (
        <Bouton onPress={() => void connecter()} disabled={enCours || historique.enCours}>
          Connecter
        </Bouton>
      )}
    </View>
  );
}
