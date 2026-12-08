import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { ouvrirAutorisation } from '@/data/acces/ouvrir-autorisation';
import { deconnecterIntervals, preparerConnexionIntervals, synchroniserIntervals, type ConnexionIntervals } from '@/data/acces/api';
import { RETOUR_APP_INTERVALS, lireRetourIntervals, messageErreurIntervals } from '@/data/acces/intervals-oauth';
import { useHistoriqueSource } from '@/hooks/useHistoriqueSource';
import { chargerMesures } from '@/stores/mesures-sante';
import { useToastErreur } from '@/stores/toast';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La carte Intervals.icu de la feuille des Connexions : connecter (Intervals.icu s'ouvre, puis le lien profond rush://intervals ramène dans l'app), synchroniser, déconnecter.
const texteDate = (iso: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

interface Props {
  intervals: ConnexionIntervals | null;
  userId: string | null;
  /** Relit la connexion (après une connexion, une synchro ou une déconnexion). */
  onChange: () => void;
}

export function CarteIntervals({ intervals, userId, onChange }: Props) {
  const p = usePalette();
  const [enCours, setEnCours] = useState(false);
  const [info, setInfo] = useState('');
  useToastErreur(info, 'info');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);
  // Tout l'historique : proposé après la première synchro, puis à la demande (bouton « Réimporter »)
  const historique = useHistoriqueSource('intervals', userId, onChange);

  const surChangement = useRef(onChange);
  surChangement.current = onChange;
  const traiterRetour = useRef<(url: string | null | undefined) => void>(() => {});
  // Retour de Intervals par le lien profond (rush://intervals?intervals_connected=1 ou ?intervals_error=…)
  useEffect(() => {
    const traiter = (url: string | null | undefined) => {
      const r = lireRetourIntervals(url);
      if (!r) return;
      setEnCours(false);
      if (r.connecte) {
        setErreur('');
        setInfo('Intervals.icu est connecté. Lance la synchro pour importer tes séances.');
        surChangement.current();
      } else if (r.erreur) {
        setInfo('');
        setErreur(messageErreurIntervals(r.erreur));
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
    const r = await preparerConnexionIntervals();
    if (!r.data) {
      setEnCours(false);
      return setErreur(r.erreur);
    }
    try {
      traiterRetour.current(await ouvrirAutorisation(r.data, RETOUR_APP_INTERVALS));
    } catch {
      setErreur("Impossible d'ouvrir Intervals.icu.");
    }
    setEnCours(false);
  };

  const synchroniser = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await synchroniserIntervals();
    setEnCours(false);
    if (!r.data) return setErreur(r.erreur);
    const { ajoutees, doublons, jours } = r.data;
    const morceaux = [
      ajoutees > 0 ? `${ajoutees} séance${ajoutees > 1 ? 's' : ''} importée${ajoutees > 1 ? 's' : ''}` : '',
      jours > 0 ? `${jours} jour${jours > 1 ? 's' : ''} de santé` : '',
      doublons > 0 ? `${doublons} déjà dans Rush` : '',
    ].filter(Boolean);
    setInfo(morceaux.length ? `Importé : ${morceaux.join(', ')}.` : "Rien de nouveau chez Intervals.icu. Les activités reçues de Strava ne sont pas lisibles : Rush les prend directement chez Strava.");
    if (userId) void chargerMesures(userId);
    onChange();
    await historique.lancerSiPasFait();
  };

  const deconnecter = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await deconnecterIntervals();
    setEnCours(false);
    if (r.erreur) return setErreur(r.erreur);
    setInfo('Intervals.icu déconnecté. Ses séances et ses mesures ont été retirées de Rush.');
    if (userId) void chargerMesures(userId);
    onChange();
  };

  return (
    <View style={{ gap: espace.e3 }}>
      {intervals ? <Text style={[typo.petit, { color: intervals.last_sync_status === 'error' ? p.danger : p.texteMuet }]}>{intervals.last_sync_status === 'error' ? 'Dernière synchro en erreur' : intervals.last_sync_at ? `Dernière synchro : ${texteDate(intervals.last_sync_at)}` : 'Pas encore synchronisé'}</Text> : null}
      {historique.progres ? <Text style={[typo.petit, { color: p.texteDoux }]}>{historique.progres}</Text> : null}
      {enCours || historique.enCours ? <ActivityIndicator color={p.texteDoux} /> : null}
      {intervals ? (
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
