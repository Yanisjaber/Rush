import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { ChoixEffort } from '@/components/champs/ChoixEffort';
import { formatNombre } from '@/data/outils/format';
import { chronoSeance } from '@/data/sports/seance-directe';
import { espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La feuille « Terminer la séance ? » de l'enregistreur : durée, séries et volume, le nom de la séance, l'effort ressenti de 1 à 10,
// puis Enregistrer, Continuer ou Supprimer la séance. Les actions renvoient '' si tout s'est bien passé, sinon le message d'erreur.
interface Props {
  ouvert: boolean;
  onFermer: () => void;
  couleur: string;
  dureeS: number;
  series: number;
  volume: number;
  /** Le nom proposé (celui des réglages de la séance) ; par défaut « Séance de muscu ». */
  nomInitial?: string;
  onEnregistrer: (nom: string, rpe: number | null) => Promise<string>;
  onSupprimer: () => Promise<string>;
}

function Chiffre({ valeur, etiquette }: { valeur: string; etiquette: string }) {
  const p = usePalette();
  return (
    <View accessible accessibilityLabel={`${etiquette} : ${valeur}`} style={[styles.chiffre, { borderColor: p.trait, backgroundColor: p.surface }]}>
      <Text style={[typo.micro, { color: p.texteDoux }]}>{etiquette.toUpperCase()}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit style={[typo.titre2, { color: p.texte, fontVariant: ['tabular-nums'] }]}>{valeur}</Text>
    </View>
  );
}

export function FeuilleFin({ ouvert, onFermer, couleur, dureeS, series, volume, nomInitial = 'Séance de muscu', onEnregistrer, onSupprimer }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const [nom, setNom] = useState(nomInitial);
  useEffect(() => { if (ouvert) setNom(nomInitial); }, [ouvert, nomInitial]);
  const [rpe, setRpe] = useState<number | null>(null);
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  const enregistrer = async () => {
    if (enCours) return;
    setEnCours(true);
    setErreur('');
    const msg = await onEnregistrer(nom, rpe);
    setEnCours(false);
    if (msg) setErreur(msg); // sinon l'écran se ferme tout seul (la séance est terminée)
  };
  const supprimer = () =>
    Alert.alert('Supprimer la séance ?', 'La séance et toutes ses séries sont effacées, sans retour possible.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer la séance',
        style: 'destructive',
        onPress: async () => {
          setEnCours(true);
          const msg = await onSupprimer();
          setEnCours(false);
          if (msg) setErreur(msg);
        },
      },
    ]);

  return (
    <Modal visible={ouvert} transparent animationType="slide" onRequestClose={onFermer}>
      <Pressable accessibilityRole="button" accessibilityLabel="Continuer la séance" onPress={onFermer} style={styles.fond} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.feuille, { backgroundColor: p.surface2, borderColor: p.traitFort, paddingBottom: bas + espace.e3 }]} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={[typo.titre2, { color: p.texte }]}>Terminer la séance ?</Text>
          <View style={styles.chiffres}>
            <Chiffre valeur={chronoSeance(dureeS)} etiquette="Durée" />
            <Chiffre valeur={String(series)} etiquette="Séries" />
            <Chiffre valeur={`${formatNombre(volume)} kg`} etiquette="Volume" />
          </View>
          <ChampTexte etiquette="Nom de la séance" value={nom} onChangeText={setNom} maxLength={120} returnKeyType="done" />
          <ChoixEffort valeur={rpe} onChange={setRpe} etiquette="Effort ressenti (facultatif)" />
          {series === 0 ? <Text style={[typo.petit, { color: p.texteDoux }]}>Aucune série enregistrée : il n'y a rien à garder. Tu peux continuer la séance ou la supprimer.</Text> : null}
          {erreur ? <Text accessibilityRole="alert" style={[typo.petit, { color: p.danger }]}>{erreur}</Text> : null}
          <Pressable
            onPress={enregistrer}
            disabled={enCours || series === 0}
            accessibilityRole="button"
            accessibilityState={{ disabled: enCours || series === 0 }}
            accessibilityLabel="Enregistrer la séance"
            style={({ pressed }) => [styles.enregistrer, { backgroundColor: couleur, opacity: series === 0 ? 0.4 : pressed ? 0.8 : 1 }]}
          >
            {enCours ? <ActivityIndicator color={p.encreSurCouleur} /> : <Text style={[typo.corpsFort, { color: p.encreSurCouleur }]}>Enregistrer la séance</Text>}
          </Pressable>
          <View style={styles.pied}>
            <Pressable onPress={onFermer} accessibilityRole="button" accessibilityLabel="Continuer la séance" style={({ pressed }) => [styles.lien, pressed && { opacity: 0.6 }]}>
              <Text style={[typo.petit, { color: p.texteDoux, fontWeight: '600' }]}>Continuer la séance</Text>
            </Pressable>
            <Pressable onPress={supprimer} disabled={enCours} accessibilityRole="button" accessibilityLabel="Supprimer la séance" style={({ pressed }) => [styles.lien, pressed && { opacity: 0.6 }]}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" stroke={p.danger} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
              <Text style={[typo.petit, { color: p.danger, fontWeight: '600' }]}>Supprimer la séance</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  feuille: { borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: 1, padding: espace.e4, gap: espace.e3 },
  chiffres: { flexDirection: 'row', gap: espace.e2 },
  chiffre: { flex: 1, borderWidth: 1, borderRadius: rayon.base, padding: espace.e2, gap: 2 },
  enregistrer: { minHeight: 56, borderRadius: rayon.base, alignItems: 'center', justifyContent: 'center' },
  pied: { flexDirection: 'row', justifyContent: 'space-between' },
  lien: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: espace.e2 },
});
