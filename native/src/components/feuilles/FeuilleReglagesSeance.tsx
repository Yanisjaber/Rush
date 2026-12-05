import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { chronoRepos } from '@/data/sports/repos';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les réglages de la séance en cours (le logo en haut de l'enregistreur) : le repos visé du minuteur, le nom de la séance, la vibration de fin de repos.
// Ils valent pour cette séance ; le nom est repris dans « Terminer la séance ».
const PAS = 15; // le repos se règle de 15 s en 15 s
const MIN = 15;
const MAX = 600;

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
}

function Pas({ libelle, onPress, desactive, couleur }: { libelle: string; onPress: () => void; desactive: boolean; couleur: string }) {
  const p = usePalette();
  return (
    <Pressable onPress={onPress} disabled={desactive} accessibilityRole="button" accessibilityState={{ disabled: desactive }} accessibilityLabel={libelle} style={({ pressed }) => [styles.pas, { borderColor: couleur, opacity: desactive ? 0.3 : pressed ? 0.6 : 1 }]}>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}>
        <Path d={libelle.startsWith('Moins') ? 'M6 12h12' : 'M12 6v12M6 12h12'} stroke={p.texte} strokeWidth={2.6} strokeLinecap="round" />
      </Svg>
    </Pressable>
  );
}

export function FeuilleReglagesSeance({ ouvert, onFermer, couleur, reposActif, onReposActif, repos, onRepos, nom, onNom, vibrer, onVibrer }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  return (
    <Modal visible={ouvert} transparent animationType="slide" onRequestClose={onFermer}>
      <Pressable accessibilityRole="button" accessibilityLabel="Fermer les réglages" onPress={onFermer} style={styles.fond} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.feuille, { backgroundColor: p.surface2, borderColor: p.traitFort, paddingBottom: bas + espace.e3 }]} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={[typo.titre2, { color: p.texte }]}>Réglages de la séance</Text>

          <View style={styles.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>Récupération</Text>
              <Text style={[typo.petit, { color: p.texteDoux }]}>Le minuteur entre les séries et les temps de repos notés. Désactivée, rien n'est affiché ni enregistré.</Text>
            </View>
            <Switch value={reposActif} onValueChange={onReposActif} accessibilityLabel="Récupération" trackColor={{ true: couleur }} />
          </View>

          <View style={[styles.ligne, !reposActif && { opacity: 0.35 }]} pointerEvents={reposActif ? 'auto' : 'none'}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>Repos visé</Text>
              <Text style={[typo.petit, { color: p.texteDoux }]}>Le minuteur entre deux séries ; c'est le repos noté sur chaque série.</Text>
            </View>
            <Pas libelle="Moins 15 secondes de repos" onPress={() => onRepos(Math.max(MIN, repos - PAS))} desactive={repos <= MIN} couleur={couleur} />
            <Text accessibilityLabel={`Repos visé : ${chronoRepos(repos)}`} style={[typo.titre3, { color: p.texte, minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>{chronoRepos(repos)}</Text>
            <Pas libelle="Plus 15 secondes de repos" onPress={() => onRepos(Math.min(MAX, repos + PAS))} desactive={repos >= MAX} couleur={couleur} />
          </View>

          <ChampTexte etiquette="Nom de la séance" value={nom} onChangeText={onNom} maxLength={120} returnKeyType="done" />

          <View style={[styles.ligne, !reposActif && { opacity: 0.35 }]} pointerEvents={reposActif ? 'auto' : 'none'}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>Vibration de fin de repos</Text>
              <Text style={[typo.petit, { color: p.texteDoux }]}>Le téléphone vibre quand le minuteur arrive à zéro.</Text>
            </View>
            <Switch value={vibrer} onValueChange={onVibrer} accessibilityLabel="Vibration de fin de repos" trackColor={{ true: couleur }} />
          </View>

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
  pas: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
