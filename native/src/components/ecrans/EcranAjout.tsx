import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/ui/Bouton';
import { BoutonEnregistrer } from '@/components/ui/BoutonEnregistrer';
import { espace, rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { useToastErreur } from '@/stores/toast';

// Le gabarit des écrans d'ajout du « + » : les champs, l'erreur éventuelle et le bouton d'enregistrement (le titre est celui de l'en-tête de l'écran). Le clavier ne cache jamais les champs
// (on peut faire défiler, et toucher en dehors d'un champ le ferme).
// `entete` : un bandeau fixe au-dessus de la zone qui défile (la carte du haut et les onglets de la compétition restent en vue pendant la saisie).
// `supprimer` : en modification, un bouton « Supprimer » sous celui d'enregistrement, avec une confirmation ; une fois supprimé, on revient deux écrans en arrière (le formulaire et la fiche
// de l'élément supprimé). `onConfirmer` renvoie un message d'erreur, vide si tout s'est bien passé.
export interface Suppression {
  libelle: string;
  titre: string;
  message: string;
  onConfirmer: () => Promise<string>;
}

export function EcranAjout({ bouton, enCours, erreur, onValider, action, entete, supprimer, boutonFixe = false, children }: { bouton: string; enCours: boolean; erreur: string; onValider: () => Promise<boolean>; action?: () => void; entete?: ReactNode; supprimer?: Suppression; /** Le bouton d'enregistrement reste collé en bas de l'écran, au même endroit quelle que soit la hauteur du formulaire (au lieu de suivre la fin des champs). */ boutonFixe?: boolean; children: ReactNode }) {
  const p = usePalette();
  const router = useRouter();
  useToastErreur(erreur);
  const bas = useSafeAreaInsets().bottom;
  const [suppression, setSuppression] = useState(false);
  const [erreurSuppression, setErreurSuppression] = useState('');
  useToastErreur(erreurSuppression);
  const confirmer = () => {
    if (!supprimer || suppression) return;
    Alert.alert(supprimer.titre, supprimer.message, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setSuppression(true);
            const e = await supprimer.onConfirmer();
            setSuppression(false);
            if (e) return setErreurSuppression(e);
            router.dismiss(2);
          })();
        },
      },
    ]);
  };
  const boutonEnregistrer = action ? (
    // Un bouton qui n'enregistre rien (ex. « Choisir un fichier ») : ni coche verte, ni fermeture de la page
    <Bouton disabled={enCours || suppression} onPress={() => { if (!enCours && !suppression) action(); }}>{enCours ? 'Enregistrement…' : bouton}</Bouton>
  ) : (
    <BoutonEnregistrer onEnregistrer={onValider} envoi={enCours} inactif={suppression} libelle={bouton} />
  );
  return (
    <>
      {entete ? <View style={[styles.entete, { backgroundColor: p.fond }]}>{entete}</View> : null}
    <ScrollView style={boutonFixe ? { flex: 1 } : undefined} contentContainerStyle={{ paddingBottom: boutonFixe ? espace.e4 : bas + espace.e6 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      {/* Toucher à côté d'un champ ferme le clavier (le curseur disparaît, ce qui est tapé reste) ; les champs et les boutons gardent leur propre toucher */}
      <Pressable accessible={false} onPress={Keyboard.dismiss} style={styles.contenu}>
        {children}
        
        {boutonFixe ? null : boutonEnregistrer}
        {supprimer ? (
          <View style={{ gap: espace.e2 }}>
            
            <Bouton variante="danger" onPress={confirmer} disabled={suppression} accessibilityLabel={supprimer.libelle}>
              {suppression ? 'Suppression…' : supprimer.libelle}
            </Bouton>
          </View>
        ) : null}
      </Pressable>
    </ScrollView>
      {boutonFixe ? <View style={[styles.fixe, { backgroundColor: p.fond, paddingBottom: bas + espace.e3 }]}>{boutonEnregistrer}</View> : null}
    </>
  );
}

const styles = StyleSheet.create({
  contenu: { padding: espace.e4, gap: espace.e4 },
  fixe: { paddingHorizontal: espace.e4, paddingTop: espace.e2 },
  entete: { paddingHorizontal: espace.e4, paddingTop: espace.e2, paddingBottom: espace.e3, gap: espace.e3 },
});
