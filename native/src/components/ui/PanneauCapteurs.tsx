import { Pressable, StyleSheet, Text, View } from 'react-native';
import { chercherCapteurs, connecterCapteur, deconnecterCapteur, NOMS_TYPES, useCapteurs, type Capteur, type TypeCapteur } from '@/services/capteurs-ble';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La connexion des capteurs Bluetooth : ceinture cardio, capteur de puissance, de cadence ou de pied. Ce que dit l'état (recherche, Bluetooth éteint…),
// les capteurs déjà reliés (on les coupe d'un toucher), ceux trouvés (on les relie d'un toucher) et le bouton de recherche.
// Posé dans la fenêtre de l'enregistreur d'activité, sur l'écran de départ et dans les réglages de la séance de muscu (là, ceinture seulement : `types={['fc']}`).
const TOUS: TypeCapteur[] = ['fc', 'puissance', 'cadence', 'course'];

const etiquette = (c: Capteur): string => c.types.map((t) => NOMS_TYPES[t]).join(' + ');

export function PanneauCapteurs({ couleur, types = TOUS }: { couleur: string; types?: TypeCapteur[] }) {
  const p = usePalette();
  const c = useCapteurs();
  const seulementFc = types.length === 1 && types[0] === 'fc';
  const reliesPertinents = c.connectes.filter((x) => x.types.some((t) => types.includes(t)));
  const texte =
    c.etat === 'recherche' ? (c.trouves.length ? 'Choisis un capteur :' : seulementFc ? 'Recherche… mets ta ceinture (électrodes mouillées).' : 'Recherche… réveille ton capteur (un tour de pédale, ou mets la ceinture).')
    : c.connexion ? 'Connexion…'
    : c.etat === 'bluetooth-eteint' ? "Le Bluetooth est éteint : allume-le dans les Réglages de l'iPhone."
    : c.etat === 'refuse' ? "Rush n'a pas le droit d'utiliser le Bluetooth : autorise-le dans Réglages."
    : c.etat === 'indisponible' ? "Le Bluetooth n'est pas disponible dans cette version de l'app."
    : c.trouves.length ? 'Choisis un capteur :'
    : reliesPertinents.length ? 'Capteurs reliés : leurs mesures apparaissent à l\'écran et partent dans l\'enregistrement.'
    : 'Aucun capteur trouvé. Réveille-le et relance la recherche.';
  return (
    <View style={{ gap: espace.e3 }}>
      <Text style={[typo.petit, { color: p.texteDoux }]}>{texte}</Text>
      {reliesPertinents.map((a) => (
        <Pressable key={a.id} onPress={() => void deconnecterCapteur(a.id)} accessibilityRole="button" accessibilityLabel={`Déconnecter ${a.nom}`} style={({ pressed }) => [styles.ligne, { backgroundColor: p.surface2, opacity: pressed ? 0.7 : 1 }]}>
          <View style={[styles.point, { backgroundColor: couleur }]} />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={[typo.corpsFort, { color: p.texte }]}>{a.nom}</Text>
            <Text style={[typo.petit, { color: p.texteDoux }]}>{etiquette(a)}</Text>
          </View>
          <Text style={[typo.petit, { color: p.texteDoux }]}>Déconnecter</Text>
        </Pressable>
      ))}
      {c.trouves.map((a) => (
        <Pressable key={a.id} onPress={() => void connecterCapteur(a)} accessibilityRole="button" accessibilityLabel={`Connecter ${a.nom}, ${etiquette(a)}`} style={({ pressed }) => [styles.ligne, { backgroundColor: p.surface2, opacity: pressed ? 0.7 : 1 }]}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={[typo.corpsFort, { color: p.texte }]}>{a.nom}</Text>
            <Text style={[typo.petit, { color: p.texteDoux }]}>{etiquette(a)}</Text>
          </View>
          <Text style={[typo.petit, { color: couleur }]}>Connecter</Text>
        </Pressable>
      ))}
      {c.etat !== 'recherche' && !c.connexion ? (
        <Pressable onPress={() => void chercherCapteurs(types)} accessibilityRole="button" style={({ pressed }) => [styles.relancer, { borderColor: p.traitFort, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={[typo.corpsFort, { color: p.texte }]}>{reliesPertinents.length || c.trouves.length ? 'Chercher un autre capteur' : 'Rechercher'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { minHeight: 56, borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: espace.e4, gap: espace.e3 },
  point: { width: 10, height: 10, borderRadius: 5 },
  relancer: { minHeight: 48, borderRadius: 24, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
