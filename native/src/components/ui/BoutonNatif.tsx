import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Un bouton plein à la couleur du sport (Terminer, Série faite). C'est la version JS, utilisée sur Android et sur les iPhone sans verre liquide ;
// sur iOS 26, BoutonNatif.ios.tsx dessine le vrai bouton d'Apple.
export interface PropsBoutonNatif {
  libelle: string;
  onPress: () => void;
  /** La couleur du bouton (la couleur du sport) */
  teinte: string;
  /** « grand » : pleine largeur, bouton d'action principal du bas d'écran ; « moyen » : bouton de barre */
  taille?: 'moyen' | 'grand';
  accessibilityLabel?: string;
  desactive?: boolean;
  /** Un enregistrement est en cours : le bouton se grise et affiche une roue */
  enCours?: boolean;
  /** Couleur du texte (par défaut l'encre sur couleur) : pour un bouton neutre foncé en thème clair */
  couleurTexte?: string;
}

export function BoutonNatif({ libelle, onPress, teinte, taille = 'moyen', accessibilityLabel, desactive, enCours, couleurTexte }: PropsBoutonNatif) {
  const p = usePalette();
  const grand = taille === 'grand';
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive || enCours}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? libelle}
      accessibilityState={{ disabled: desactive || enCours, busy: enCours }}
      style={({ pressed }) => [styles.base, grand ? styles.grand : styles.moyen, { backgroundColor: teinte, opacity: desactive || enCours ? 0.6 : pressed ? 0.85 : 1 }]}
    >
      {enCours ? <ActivityIndicator color={couleurTexte ?? p.encreSurCouleur} /> : <Text style={[grand ? typo.titre3 : typo.petit, { color: couleurTexte ?? p.encreSurCouleur, fontFamily: police.texte600 }]}>{libelle}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  moyen: { minHeight: 44, paddingHorizontal: espace.e4, borderRadius: rayon.rond },
  grand: { minHeight: 64, alignSelf: 'stretch', borderRadius: rayon.carte },
});
