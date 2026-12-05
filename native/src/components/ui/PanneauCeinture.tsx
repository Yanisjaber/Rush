import { Pressable, StyleSheet, Text, View } from 'react-native';
import { chercherCeintures, connecterCeinture, deconnecterCeinture, useCeinture } from '@/services/ceinture-cardio';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La connexion d'une ceinture cardio Bluetooth : ce que dit l'état (recherche, connectée, Bluetooth éteint…), la liste des ceintures trouvées et le bouton de recherche.
// Posé dans la fenêtre de l'enregistreur d'activité et dans les réglages de la séance de muscu.
export function PanneauCeinture({ couleur, onConnectee }: { couleur: string; onConnectee?: () => void }) {
  const p = usePalette();
  const c = useCeinture();
  const texte =
    c.etat === 'recherche' ? (c.trouves.length ? 'Choisis ta ceinture :' : 'Recherche… mets ta ceinture (électrodes mouillées).')
    : c.etat === 'connexion' ? 'Connexion…'
    : c.etat === 'connectee' ? "Connectée : ta FC apparaît à l'écran et part dans l'enregistrement."
    : c.etat === 'bluetooth-eteint' ? "Le Bluetooth est éteint : allume-le dans les Réglages de l'iPhone."
    : c.etat === 'refusee' ? "Rush n'a pas le droit d'utiliser le Bluetooth : autorise-le dans Réglages."
    : c.etat === 'indisponible' ? "Le Bluetooth n'est pas disponible dans cette version de l'app."
    : c.trouves.length ? 'Choisis ta ceinture :' : 'Aucune ceinture trouvée. Mets-la et relance la recherche.';
  return (
    <View style={{ gap: espace.e3 }}>
      <Text style={[typo.petit, { color: p.texteDoux }]}>{texte}</Text>
      {c.etat === 'connectee' && c.appareil ? (
        <Pressable onPress={() => void deconnecterCeinture()} accessibilityRole="button" accessibilityLabel={`Déconnecter ${c.appareil.nom}`} style={({ pressed }) => [styles.ligne, { backgroundColor: p.surface2, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{c.appareil.nom}</Text>
          <Text style={[typo.petit, { color: p.texteDoux }]}>Déconnecter</Text>
        </Pressable>
      ) : (
        c.trouves.map((a) => (
          <Pressable
            key={a.id}
            onPress={() => void connecterCeinture(a).then((ok) => ok && onConnectee?.())}
            accessibilityRole="button"
            accessibilityLabel={`Connecter ${a.nom}`}
            style={({ pressed }) => [styles.ligne, { backgroundColor: p.surface2, opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>{a.nom}</Text>
            <Text style={[typo.petit, { color: couleur }]}>Connecter</Text>
          </Pressable>
        ))
      )}
      {c.etat !== 'connectee' && c.etat !== 'recherche' && c.etat !== 'connexion' ? (
        <Pressable onPress={() => void chercherCeintures()} accessibilityRole="button" style={({ pressed }) => [styles.relancer, { borderColor: p.traitFort, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={[typo.corpsFort, { color: p.texte }]}>Rechercher à nouveau</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { minHeight: 52, borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: espace.e4, gap: espace.e3 },
  relancer: { minHeight: 48, borderRadius: 24, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
