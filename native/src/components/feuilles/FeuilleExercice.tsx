import { useEffect, useRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { chronoRepos } from '@/data/sports/repos';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le menu d'un exercice ouvert (les trois points de sa carte) : son repos visé (propre à l'exercice, gardé d'une séance à l'autre),
// le détail de l'exercice (records, évolution, historique) et sa suppression.
export const PAS_REPOS = 5;
export const MIN_REPOS = 15;
export const MAX_REPOS = 600;
const PAS = PAS_REPOS;
const MIN = MIN_REPOS;
const MAX = MAX_REPOS;

interface Props {
  ouvert: boolean;
  onFermer: () => void;
  couleur: string;
  nom: string;
  reposActif: boolean;
  /** Le repos visé de cet exercice (le sien, ou le défaut de la séance). */
  repos: number;
  onRepos: (secondes: number) => void;
  onDetail: () => void;
  onSupprimer: () => void;
}

export function Pas({ libelle, onPress, desactive, couleur }: { libelle: string; onPress: () => void; desactive: boolean; couleur: string }) {
  const p = usePalette();
  // Rester appuyé fait défiler : après un court délai, le pas se répète. `onPress` change à chaque pas (le repos a bougé) : on garde le dernier.
  const dernier = useRef(onPress);
  dernier.current = onPress;
  const attente = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boucle = useRef<ReturnType<typeof setInterval> | null>(null);
  const defile = useRef(false);
  const arreter = () => {
    if (attente.current) clearTimeout(attente.current);
    if (boucle.current) clearInterval(boucle.current);
    attente.current = null;
    boucle.current = null;
  };
  useEffect(() => arreter, []);
  useEffect(() => { if (desactive) arreter(); }, [desactive]);
  return (
    <Pressable
      onPress={() => { if (!defile.current) onPress(); }}
      onPressIn={() => {
        defile.current = false;
        arreter();
        attente.current = setTimeout(() => {
          defile.current = true;
          dernier.current();
          boucle.current = setInterval(() => dernier.current(), 90);
        }, 400);
      }}
      onPressOut={arreter}
      disabled={desactive} accessibilityRole="button" accessibilityState={{ disabled: desactive }} accessibilityLabel={libelle} hitSlop={6} style={({ pressed }) => [styles.pas, { opacity: desactive ? 0.3 : pressed ? 0.6 : 1 }]}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}>
        <Path d={libelle.startsWith('Moins') ? 'M6 12h12' : 'M12 6v12M6 12h12'} stroke={couleur} strokeWidth={2.4} strokeLinecap="round" />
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

export function FeuilleExercice({ ouvert, onFermer, couleur, nom, reposActif, repos, onRepos, onDetail, onSupprimer }: Props) {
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
              </View>
              <Pas libelle="Moins 5 secondes de repos" onPress={() => onRepos(Math.max(MIN, repos - PAS))} desactive={repos <= MIN} couleur={couleur} />
              <Text accessibilityLabel={`Repos de cet exercice : ${chronoRepos(repos)}`} style={[typo.titre3, { color: p.texte, minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>{chronoRepos(repos)}</Text>
              <Pas libelle="Plus 5 secondes de repos" onPress={() => onRepos(Math.min(MAX, repos + PAS))} desactive={repos >= MAX} couleur={couleur} />
            </View>
          </View>
        ) : (
          <Text style={[typo.petit, { color: p.texteDoux }]}>Le temps de repos est désactivé dans les réglages de la séance.</Text>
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
  // Juste le signe, sans cercle (zone de toucher de 44 px grâce à hitSlop)
  pas: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  action: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: espace.e3 },
  lien: { minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' },
});
