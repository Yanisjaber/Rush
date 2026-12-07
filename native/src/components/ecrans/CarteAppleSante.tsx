import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { appleSanteDisponible, connecterAppleSante, deconnecterAppleSante, importerAppleSante, type EtatAppleSante } from '@/data/acces/apple-sante';
import { chargerMesures } from '@/stores/mesures-sante';
import { useToastErreur } from '@/stores/toast';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La carte Apple Santé de la feuille des Connexions : connecter (la fenêtre d'Apple s'ouvre), importer les 60 derniers jours, arrêter.
// Lecture seule : Rush ne modifie jamais Santé. Apple ne dit pas à l'app quelles permissions ont été refusées : si une donnée manque, c'est dans Réglages › Santé.
const JOURS_IMPORT = 60;

interface Props {
  userId: string | null;
  etat: EtatAppleSante;
  /** Relit l'état (après une connexion, un import ou un arrêt). */
  onChange: () => void;
}

const texteDate = (iso: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

export function CarteAppleSante({ userId, etat, onChange }: Props) {
  const p = usePalette();
  const [enCours, setEnCours] = useState(false);
  const [resultat, setResultat] = useState('');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);
  const disponible = appleSanteDisponible();

  async function importer() {
    if (!userId) return;
    setEnCours(true);
    setErreur('');
    setResultat('');
    const r = await importerAppleSante(userId, JOURS_IMPORT);
    setEnCours(false);
    if (r.erreur) return setErreur(r.erreur);
    const parties: string[] = [];
    if (r.jours > 0) parties.push(`${r.jours} jour${r.jours > 1 ? 's' : ''} de santé`);
    if (r.seances > 0) parties.push(`${r.seances} séance${r.seances > 1 ? 's' : ''}`);
    setResultat(parties.length > 0 ? `Importé : ${parties.join(' et ')}.${r.doublons > 0 ? ` ${r.doublons} déjà dans Rush.` : ''}` : r.doublons > 0 ? 'Tout était déjà dans Rush.' : `Santé n'a rien renvoyé (${r.lus}). Vérifie l'accès dans Réglages › Santé › Accès aux données › Rush.`);
    void chargerMesures(userId);
    onChange();
  }

  async function connecter() {
    setEnCours(true);
    setErreur('');
    const r = await connecterAppleSante();
    setEnCours(false);
    if (!r.ok) return setErreur(r.erreur);
    onChange();
    await importer();
  }

  async function arreter() {
    await deconnecterAppleSante();
    setResultat('');
    onChange();
  }

  if (!disponible) {
    return (
      <Text style={[typo.petit, { color: p.texteMuet }]}>
        Apple Santé n'est pas disponible ici : il faut un iPhone avec la dernière version de Rush. Sur Android, ce sera Health Connect.
      </Text>
    );
  }

  return (
    <View style={{ gap: espace.e3 }}>
      {etat.actif ? <Text style={[typo.petit, { color: p.texteMuet }]}>{etat.dernierImport ? `Dernier import : ${texteDate(etat.dernierImport)}` : 'Pas encore importé'}</Text> : null}
      {resultat ? <Text style={[typo.petit, { color: p.texteDoux }]}>{resultat}</Text> : null}
      {enCours ? <ActivityIndicator color={p.texteDoux} /> : null}
      {etat.actif ? (
        <>
          <Bouton onPress={() => void importer()} disabled={enCours || !userId}>{`Importer les ${JOURS_IMPORT} derniers jours`}</Bouton>
          <Bouton variante="discret" onPress={() => void arreter()} disabled={enCours}>
            Mettre en pause
          </Bouton>
        </>
      ) : (
        <Bouton onPress={() => void connecter()} disabled={enCours || !userId}>
          Connecter Apple Santé
        </Bouton>
      )}
    </View>
  );
}
