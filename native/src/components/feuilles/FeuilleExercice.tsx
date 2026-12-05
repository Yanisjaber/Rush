import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RoueValeurs } from '@/components/ui/RoueValeurs';
import { chronoRepos, MINUTES_REPOS, positionsRoues, SECONDES_REPOS, secondesDepuisRoues } from '@/data/sports/repos';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le menu d'un exercice ouvert (les trois points de sa carte) : son repos visé (propre à l'exercice, gardé d'une séance à l'autre),
// le détail de l'exercice (records, évolution, historique) et sa suppression.
const PAS = 5;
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
    <Pressable onPress={onPress} disabled={desactive} accessibilityRole="button" accessibilityState={{ disabled: desactive }} accessibilityLabel={libelle} hitSlop={6} style={({ pressed }) => [styles.pas, { opacity: desactive ? 0.3 : pressed ? 0.6 : 1 }]}>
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

export function FeuilleExercice({ ouvert, onFermer, couleur, nom, reposActif, repos, parDefaut, onRepos, onDefaut, onDetail, onSupprimer }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const [roues, setRoues] = useState(false); // les roues (minutes, secondes) sous la ligne : pour aller plus vite qu'avec − et +
  const pos = positionsRoues(repos);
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
              <Pas libelle="Moins 5 secondes de repos" onPress={() => onRepos(Math.max(MIN, repos - PAS))} desactive={repos <= MIN} couleur={couleur} />
              <Pressable onPress={() => setRoues((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: roues }} accessibilityLabel={`Repos de cet exercice : ${chronoRepos(repos)}. Toucher pour choisir avec les roues`} hitSlop={6}>
                <Text style={[typo.titre3, { color: roues ? couleur : p.texte, minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>{chronoRepos(repos)}</Text>
              </Pressable>
              <Pas libelle="Plus 5 secondes de repos" onPress={() => onRepos(Math.min(MAX, repos + PAS))} desactive={repos >= MAX} couleur={couleur} />
            </View>
            {roues ? (
              <View style={styles.roues}>
                <View style={styles.colonneRoue}>
                  <Text style={[typo.micro, { color: p.texteDoux }]}>MIN</Text>
                  <RoueValeurs valeurs={MINUTES_REPOS} index={pos.minutes} onChange={(m) => onRepos(secondesDepuisRoues(m, pos.secondes))} etiquette="Minutes de repos" couleur={couleur} fond={p.surface2} />
                </View>
                <View style={styles.colonneRoue}>
                  <Text style={[typo.micro, { color: p.texteDoux }]}>SEC</Text>
                  <RoueValeurs valeurs={SECONDES_REPOS} index={pos.secondes} onChange={(sec) => onRepos(secondesDepuisRoues(pos.minutes, sec))} etiquette="Secondes de repos" couleur={couleur} fond={p.surface2} />
                </View>
              </View>
            ) : null}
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
  // Juste le signe, sans cercle (zone de toucher de 44 px grâce à hitSlop)
  pas: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  action: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: espace.e3 },
  roues: { flexDirection: 'row', justifyContent: 'center', gap: espace.e5 },
  colonneRoue: { alignItems: 'center', gap: 4 },
  lien: { minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' },
});
