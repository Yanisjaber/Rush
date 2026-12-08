import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { ouvrirAutorisation } from '@/data/acces/ouvrir-autorisation';
import { deconnecterWhoop, preparerConnexionWhoop, synchroniserWhoop, type ConnexionWhoop } from '@/data/acces/api';
import { RETOUR_APP_WHOOP, lireRetourWhoop, messageErreurWhoop } from '@/data/acces/whoop-oauth';
import { useHistoriqueSource } from '@/hooks/useHistoriqueSource';
import { chargerMesures } from '@/stores/mesures-sante';
import { useToastErreur } from '@/stores/toast';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La carte Whoop de la feuille des Connexions : connecter (Whoop s'ouvre, puis le lien profond rush://whoop ramène dans l'app), synchroniser, déconnecter.
const texteDate = (iso: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

interface Props {
  whoop: ConnexionWhoop | null;
  userId: string | null;
  /** Relit la connexion (après une connexion, une synchro ou une déconnexion). */
  onChange: () => void;
}

export function CarteWhoop({ whoop, userId, onChange }: Props) {
  const p = usePalette();
  const [enCours, setEnCours] = useState(false);
  const [info, setInfo] = useState('');
  useToastErreur(info, 'info');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);
  // Tout l'historique : proposé après la première synchro, puis à la demande (bouton « Réimporter »)
  const historique = useHistoriqueSource('whoop', userId, onChange);

  const surChangement = useRef(onChange);
  surChangement.current = onChange;
  const traiterRetour = useRef<(url: string | null | undefined) => void>(() => {});
  // Retour de Whoop par le lien profond (rush://whoop?whoop_connected=1 ou ?whoop_error=…)
  useEffect(() => {
    const traiter = (url: string | null | undefined) => {
      const r = lireRetourWhoop(url);
      if (!r) return;
      setEnCours(false);
      if (r.connecte) {
        setErreur('');
        setInfo('Whoop est connecté. Lance la synchro pour importer tes nuits.');
        surChangement.current();
      } else if (r.erreur) {
        setInfo('');
        setErreur(messageErreurWhoop(r.erreur));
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
    const r = await preparerConnexionWhoop();
    if (!r.data) {
      setEnCours(false);
      return setErreur(r.erreur);
    }
    try {
      traiterRetour.current(await ouvrirAutorisation(r.data, RETOUR_APP_WHOOP));
    } catch {
      setErreur("Impossible d'ouvrir Whoop.");
    }
    setEnCours(false);
  };

  const synchroniser = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await synchroniserWhoop();
    setEnCours(false);
    if (!r.data) return setErreur(r.erreur);
    setInfo(r.data.jours > 0 ? `${r.data.jours} jour${r.data.jours > 1 ? 's' : ''} de sommeil et de récupération importé${r.data.jours > 1 ? 's' : ''}.` : "Whoop n'a aucune nuit récente.");
    if (userId) void chargerMesures(userId);
    onChange();
    await historique.lancerSiPasFait();
  };

  const deconnecter = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await deconnecterWhoop();
    setEnCours(false);
    if (r.erreur) return setErreur(r.erreur);
    setInfo('Whoop déconnecté. Ses données ont été retirées de Rush.');
    if (userId) void chargerMesures(userId);
    onChange();
  };

  return (
    <View style={{ gap: espace.e3 }}>
      {whoop ? <Text style={[typo.petit, { color: whoop.last_sync_status === 'error' ? p.danger : p.texteMuet }]}>{whoop.last_sync_status === 'error' ? 'Dernière synchro en erreur' : whoop.last_sync_at ? `Dernière synchro : ${texteDate(whoop.last_sync_at)}` : 'Pas encore synchronisé'}</Text> : null}
      {historique.progres ? <Text style={[typo.petit, { color: p.texteDoux }]}>{historique.progres}</Text> : null}
      {enCours || historique.enCours ? <ActivityIndicator color={p.texteDoux} /> : null}
      {whoop ? (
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
