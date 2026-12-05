import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import { MAX_REPOS, MIN_REPOS, Pas, PAS_REPOS } from '@/components/feuilles/FeuilleExercice';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { chronoRepos } from '@/data/sports/repos';
import { PanneauCapteurs } from '@/components/ui/PanneauCapteurs';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les réglages de la séance en cours (le logo en haut de l'enregistreur) : le repos visé du minuteur, le nom de la séance, la vibration de fin de repos.
// Ils valent pour cette séance ; le nom est repris dans « Terminer la séance ».
const PAS = PAS_REPOS; // le repos se règle de 5 s en 5 s (appui long : ça défile), comme dans le menu d'un exercice
const MIN = MIN_REPOS;
const MAX = MAX_REPOS;

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  couleur: string;
  /** Le suivi de la récupération (minuteur, temps notés) : activé ou non. */
  reposActif: boolean;
  onReposActif: (v: boolean) => void;
  repos: number;
  onRepos: (secondes: number) => void;
  nom: string;
  onNom: (nom: string) => void;
  vibrer: boolean;
  onVibrer: (v: boolean) => void;
  /** « Cardio Bluetooth » : la FC d'une ceinture s'affiche pendant la séance et sa moyenne est gardée avec la séance. */
  cardio: boolean;
  onCardio: (v: boolean) => void;
}

export function FeuilleReglagesSeance({ ouvert, onFermer, couleur, reposActif, onReposActif, repos, onRepos, nom, onNom, vibrer, onVibrer, cardio, onCardio }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  return (
    <Modal visible={ouvert} transparent animationType="slide" onRequestClose={onFermer}>
      <Pressable accessibilityRole="button" accessibilityLabel="Fermer les réglages" onPress={onFermer} style={styles.fond} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.feuille, { backgroundColor: p.surface2, borderColor: p.traitFort, paddingBottom: bas + espace.e3 }]} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={[typo.titre2, { color: p.texte }]}>Réglages de la séance</Text>

          <ChampTexte etiquette="Nom de la séance" value={nom} onChangeText={onNom} maxLength={120} returnKeyType="done" />

          <View style={styles.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>Temps de repos</Text>
            </View>
            <Switch value={reposActif} onValueChange={onReposActif} accessibilityLabel="Temps de repos" trackColor={{ true: couleur }} />
          </View>

          <View style={[styles.ligne, !reposActif && { opacity: 0.35 }]} pointerEvents={reposActif ? 'auto' : 'none'}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>Repos visé</Text>
            </View>
            <Pas libelle="Moins 5 secondes de repos" onPress={() => onRepos(Math.max(MIN, repos - PAS))} desactive={repos <= MIN} couleur={couleur} />
            <Text accessibilityLabel={`Repos visé : ${chronoRepos(repos)}`} style={[typo.titre3, { color: p.texte, minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>{chronoRepos(repos)}</Text>
            <Pas libelle="Plus 5 secondes de repos" onPress={() => onRepos(Math.min(MAX, repos + PAS))} desactive={repos >= MAX} couleur={couleur} />
          </View>

          <View style={[styles.ligne, !reposActif && { opacity: 0.35 }]} pointerEvents={reposActif ? 'auto' : 'none'}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>Vibration de fin de repos</Text>
            </View>
            <Switch value={vibrer} onValueChange={onVibrer} accessibilityLabel="Vibration de fin de repos" trackColor={{ true: couleur }} />
          </View>

          <View style={styles.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>Cardio Bluetooth</Text>
            </View>
            <Switch value={cardio} onValueChange={onCardio} accessibilityLabel="Cardio Bluetooth" trackColor={{ true: couleur }} />
          </View>
          {cardio ? <PanneauCapteurs couleur={couleur} types={['fc']} /> : null}

          <View style={{ alignSelf: 'stretch' }}>
            <BoutonNatif taille="grand" libelle="OK" accessibilityLabel="Fermer les réglages" onPress={onFermer} teinte={couleur} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  feuille: { borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: 1, padding: espace.e4, gap: espace.e4 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e3 },
});
