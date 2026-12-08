import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { ouvrirAutorisation } from '@/data/acces/ouvrir-autorisation';
import { deconnecterWithings, preparerConnexionWithings, synchroniserWithings, type ConnexionWithings } from '@/data/acces/api';
import { RETOUR_APP_WITHINGS, lireRetourWithings, messageErreurWithings } from '@/data/acces/withings-oauth';
import { useHistoriqueSource } from '@/hooks/useHistoriqueSource';
import { chargerMesures } from '@/stores/mesures-sante';
import { useToastErreur } from '@/stores/toast';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La carte Withings de la feuille des Connexions : connecter (Withings s'ouvre, puis le lien profond rush://withings ramène dans l'app), synchroniser, déconnecter.
const texteDate = (iso: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

interface Props {
  withings: ConnexionWithings | null;
  userId: string | null;
  /** Relit la connexion (après une connexion, une synchro ou une déconnexion). */
  onChange: () => void;
}

export function CarteWithings({ withings, userId, onChange }: Props) {
  const p = usePalette();
  const [enCours, setEnCours] = useState(false);
  const [info, setInfo] = useState('');
  useToastErreur(info, 'info');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);
  // Tout l'historique : proposé après la première synchro, puis à la demande (bouton « Réimporter »)
  const historique = useHistoriqueSource('withings', userId, onChange);

  const surChangement = useRef(onChange);
  surChangement.current = onChange;
  const traiterRetour = useRef<(url: string | null | undefined) => void>(() => {});
  // Retour de Withings par le lien profond (rush://withings?withings_connected=1 ou ?withings_error=…)
  useEffect(() => {
    const traiter = (url: string | null | undefined) => {
      const r = lireRetourWithings(url);
      if (!r) return;
      setEnCours(false);
      if (r.connecte) {
        setErreur('');
        setInfo('Withings est connecté. Lance la synchro pour importer tes mesures.');
        surChangement.current();
      } else if (r.erreur) {
        setInfo('');
        setErreur(messageErreurWithings(r.erreur));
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
    const r = await preparerConnexionWithings();
    if (!r.data) {
      setEnCours(false);
      return setErreur(r.erreur);
    }
    try {
      traiterRetour.current(await ouvrirAutorisation(r.data, RETOUR_APP_WITHINGS));
    } catch {
      setErreur("Impossible d'ouvrir Withings.");
    }
    setEnCours(false);
  };

  const synchroniser = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await synchroniserWithings();
    setEnCours(false);
    if (!r.data) return setErreur(r.erreur);
    setInfo(r.data.jours > 0 ? `${r.data.jours} jour${r.data.jours > 1 ? 's' : ''} de mesures importé${r.data.jours > 1 ? 's' : ''}.` : "Withings n'a aucune mesure récente.");
    if (userId) void chargerMesures(userId);
    onChange();
    await historique.lancerSiPasFait();
  };

  const deconnecter = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await deconnecterWithings();
    setEnCours(false);
    if (r.erreur) return setErreur(r.erreur);
    setInfo('Withings déconnecté. Ses mesures ont été retirées de Rush.');
    if (userId) void chargerMesures(userId);
    onChange();
  };

  return (
    <View style={{ gap: espace.e3 }}>
      {withings ? <Text style={[typo.petit, { color: withings.last_sync_status === 'error' ? p.danger : p.texteMuet }]}>{withings.last_sync_status === 'error' ? 'Dernière synchro en erreur' : withings.last_sync_at ? `Dernière synchro : ${texteDate(withings.last_sync_at)}` : 'Pas encore synchronisé'}</Text> : null}
      {historique.progres ? <Text style={[typo.petit, { color: p.texteDoux }]}>{historique.progres}</Text> : null}
      {enCours || historique.enCours ? <ActivityIndicator color={p.texteDoux} /> : null}
      {withings ? (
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
