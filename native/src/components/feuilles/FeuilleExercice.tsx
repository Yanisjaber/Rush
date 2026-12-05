import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { chronoRepos } from '@/data/sports/repos';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le menu d'un exercice ouvert (les trois points de sa carte) : son repos visé (propre à l'exercice, gardé d'une séance à l'autre),
// le détail de l'exercice (records, évolution, historique) et sa suppression.
const PAS = 15;
const MIN = 15;
const MAX = 600;

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  couleur: string;
  nom: string;
  reposActif: boolean;
  /** Le repos visé de cet exercice, et s'il vient du défaut (pas de réglage à lui). */
  repos: number;
  parDefaut: boolean;
  onRepos: (secondes: number) => void;
  onDefaut: () => void;
  onDetail: () => void;
  onSupprimer: () => void;
}

function Pas({ libelle, onPress, desactive, couleur }: { libelle: string; onPress: () => void; desactive: boolean; couleur: string }) {
  const p = usePalette();
  return (
    <Pressable onPress={onPress} disabled={desactive} accessibilityRole="button" accessibilityState={{ disabled: desactive }} accessibilityLabel={libelle} hitSlop={6} style={({ pressed }) => [styles.pas, { borderColor: couleur, opacity: desactive ? 0.3 : pressed ? 0.6 : 1 }]}>
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}>
        <Path d={libelle.startsWith('Moins') ? 'M6 12h12' : 'M12 6v12M6 12h12'} stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" />
      </Svg>
    </Pressable>
  );
}

function Action({ libelle, onPress, danger, icone }: { libelle: string; onPress: () => void; danger?: boolean; icone: string }) {
  const p = usePalette();
  const c = danger ? p.danger : p.texte;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} style={({ pressed }) => [styles.action, { borderColor: p.trait, backgroundColor: p.surface }, pressed && { opacity: 0.6 }]}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}><Path d={icone} stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
      <Text style={[typo.corpsFort, { color: c, flex: 1 }]}>{libelle}</Text>
    </Pressable>
  );
}

export function FeuilleExercice({ ouvert, onFermer, couleur, nom, reposActif, repos, parDefaut, onRepos, onDefaut, onDetail, onSupprimer }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  return (
    <Modal visible={ouvert} transparent animationType="slide" onRequestClose={onFermer}>
      <Pressable accessibilityRole="button" accessibilityLabel="Fermer le menu de l'exercice" onPress={onFermer} style={styles.fond} />
      <View style={[styles.feuille, { backgroundColor: p.surface2, borderColor: p.traitFort, paddingBottom: bas + espace.e3 }]} accessibilityViewIsModal>
        <Text accessibilityRole="header" numberOfLines={1} style={[typo.titre2, { color: p.texte }]}>{nom}</Text>

        {reposActif ? (
          <View style={{ gap: espace.e2 }}>
            <View style={styles.ligne}>
              <View style={{ flex: 1 }}>
                <Text style={[typo.corpsFort, { color: p.texte }]}>Repos de cet exercice</Text>
                <Text style={[typo.petit, { color: p.texteDoux }]}>{parDefaut ? 'Le repos par défaut de la séance.' : 'Gardé pour cet exercice, aux prochaines séances aussi.'}</Text>
              </View>
              <Pas libelle="Moins 15 secondes de repos" onPress={() => onRepos(Math.max(MIN, repos - PAS))} desactive={repos <= MIN} couleur={couleur} />
              <Text accessibilityLabel={`Repos de cet exercice : ${chronoRepos(repos)}`} style={[typo.titre3, { color: p.texte, minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>{chronoRepos(repos)}</Text>
              <Pas libelle="Plus 15 secondes de repos" onPress={() => onRepos(Math.min(MAX, repos + PAS))} desactive={repos >= MAX} couleur={couleur} />
            </View>
            {!parDefaut ? (
              <Pressable onPress={onDefaut} accessibilityRole="button" accessibilityLabel="Reprendre le repos par défaut" style={({ pressed }) => [styles.lien, pressed && { opacity: 0.6 }]}>
                <Text style={[typo.petit, { color: couleur, fontWeight: '600' }]}>Reprendre le repos par défaut</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <Text style={[typo.petit, { color: p.texteDoux }]}>La récupération est désactivée dans les réglages de la séance.</Text>
        )}

        <View style={{ gap: espace.e2 }}>
          <Action libelle="Voir le détail de l'exercice" onPress={onDetail} icone="M4 19V5M4 19h16M8 15l3-4 3 2 5-7" />
          <Action libelle="Supprimer l'exercice" onPress={onSupprimer} danger icone="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  feuille: { borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: 1, padding: espace.e4, gap: espace.e4 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e3 },
  // Petit rond fin (32 px) ; la zone de toucher reste de 44 px grâce à hitSlop
  pas: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  action: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: espace.e3 },
  lien: { minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' },
});
