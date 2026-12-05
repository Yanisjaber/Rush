import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import { ListeChoixExercices } from '@/components/ui/ListeChoixExercices';
import type { Exercice } from '@/data/sports/exercices';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Ajouter des exercices à la séance en cours : la même liste que l'écran de départ (on en coche plusieurs, ceux cochés montent en haut),
// puis « Ajouter · N » les met tous dans la séance. `deja` = ceux qui y sont déjà (cochés en vert, non touchables).
interface Props {
  ouvert: boolean;
  onFermer: () => void;
  /** Les exercices cochés, dans l'ordre où on les a cochés. */
  onValider: (exercices: Exercice[]) => void;
  deja: string[];
  couleur: string;
}

export function FeuilleExercices({ ouvert, onFermer, onValider, deja, couleur }: Props) {
  const p = usePalette();
  const haut = useSafeAreaInsets().top;
  const bas = useSafeAreaInsets().bottom;
  const [choix, setChoix] = useState<Exercice[]>([]);
  const fermer = () => {
    setChoix([]);
    onFermer();
  };
  const valider = () => {
    const liste = choix;
    setChoix([]);
    onValider(liste);
  };
  return (
    <Modal visible={ouvert} animationType="slide" presentationStyle="pageSheet" onRequestClose={fermer}>
      <View style={[styles.page, { backgroundColor: p.fond, paddingTop: Math.max(haut, espace.e4) > 24 ? espace.e3 : espace.e4 }]}>
        <View style={styles.tete}>
          <Text accessibilityRole="header" style={[typo.titre2, { color: p.texte, flex: 1 }]}>Ajouter des exercices</Text>
          <Pressable onPress={fermer} accessibilityRole="button" accessibilityLabel="Fermer" style={({ pressed }) => [styles.fermer, pressed && { opacity: 0.6 }]}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 6l12 12M18 6L6 18" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" /></Svg>
          </Pressable>
        </View>
        <ListeChoixExercices
          choisis={choix.map((e) => e.cle)}
          onBascule={(e) => setChoix((c) => (c.some((x) => x.cle === e.cle) ? c.filter((x) => x.cle !== e.cle) : [...c, e]))}
          deja={deja}
          couleur={couleur}
        />
        <View style={[styles.bas, { paddingBottom: Math.max(bas, espace.e3) }]}>
          <BoutonNatif taille="grand" libelle={choix.length ? `Ajouter · ${choix.length} exercice${choix.length > 1 ? 's' : ''}` : 'Ajouter'} accessibilityLabel="Ajouter les exercices cochés à la séance" onPress={valider} desactive={choix.length === 0} teinte={couleur} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  tete: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: espace.e4, paddingBottom: espace.e2 },
  fermer: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  bas: { paddingHorizontal: espace.e4, paddingTop: espace.e3 },
});
