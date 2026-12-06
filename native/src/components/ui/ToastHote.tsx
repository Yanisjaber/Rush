import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { masquerToast, useToast } from '@/stores/toast';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le toast de l'app, posé UNE fois au-dessus de tout (voir app/_layout.tsx) : une pastille en haut de l'écran.
// Erreur : fond rouge, « ! » et texte sombre (le rouge n'est jamais seul). Info : surface neutre. Un toucher la ferme.
export function ToastHote() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const opacite = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(opacite, { toValue: toast ? 1 : 0, duration: 180, useNativeDriver: true }).start();
  }, [toast, opacite]);
  if (!toast) return null;
  const erreur = toast.type === 'erreur';
  return (
    <Animated.View pointerEvents="box-none" style={[styles.hote, { top: insets.top + espace.e2, opacity: opacite }]}>
      <Pressable
        onPress={masquerToast}
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
        accessibilityLabel={`${erreur ? 'Erreur' : 'Information'} : ${toast.message}`}
        accessibilityHint="Touche pour fermer"
        style={[styles.pastille, { backgroundColor: erreur ? p.danger : p.surface2, borderColor: erreur ? p.danger : p.traitFort }]}
      >
        <Text style={[styles.icone, { color: erreur ? p.encreSurCouleur : p.texte }]}>{erreur ? '!' : 'i'}</Text>
        <Text style={[typo.corpsFort, { flex: 1, color: erreur ? p.encreSurCouleur : p.texte }]}>{toast.message}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hote: { position: 'absolute', left: espace.e4, right: espace.e4, zIndex: 1000, elevation: 1000 },
  pastille: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: espace.e3, borderRadius: rayon.carte, borderWidth: 1, paddingHorizontal: espace.e4, paddingVertical: espace.e3 },
  icone: { fontFamily: police.titre800, fontSize: 20, lineHeight: 24, width: 14, textAlign: 'center' },
});
