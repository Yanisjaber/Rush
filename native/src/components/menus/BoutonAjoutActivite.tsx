import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { dateIsoLocale } from '@/data/outils/format';
import { rayon } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le « + » de la barre du haut : enregistrer une activité, d'où qu'on soit dans l'app (maquette 4). Un rond corail qui ouvre un petit menu juste en dessous,
// une ligne par sport. La muscu s'enregistre en direct (l'enregistreur) ; les autres sports ouvrent la saisie à la main avec le sport déjà choisi.
// Plus tard, la course et le vélo pourront s'enregistrer en direct (chrono et GPS) : seule leur ligne changera.
const SPORTS_MENU: { famille: string; nom: string; type?: string; phrase?: string }[] = [
  { famille: 'muscu', nom: 'Musculation', phrase: 'En direct, série par série' },
  { famille: 'course', nom: 'Course à pied', type: 'Run' },
  { famille: 'velo', nom: 'Cyclisme', type: 'Ride' },
  { famille: 'natation', nom: 'Natation', type: 'Swim' },
  { famille: 'autre', nom: 'Ski de fond', type: 'NordicSki' },
  { famille: 'autre', nom: 'Ski alpin', type: 'AlpineSki' },
  { famille: 'hyrox', nom: 'Hyrox', type: 'Hyrox' },
];

export function BoutonAjoutActivite({ haut }: { haut: number }) {
  const p = usePalette();
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);

  const choisir = (s: (typeof SPORTS_MENU)[number]) => {
    setOuvert(false);
    if (!s.type) return router.push('/enregistreur');
    router.push({ pathname: '/ajout-sortie', params: { date: dateIsoLocale(), type: s.type } });
  };

  return (
    <>
      <Pressable
        onPress={() => setOuvert(true)}
        accessibilityRole="button"
        accessibilityLabel="Enregistrer une activité"
        accessibilityState={{ expanded: ouvert }}
        hitSlop={4}
        style={({ pressed }) => [styles.rond, { backgroundColor: p.surface2, borderColor: p.traitFort, opacity: pressed ? 0.7 : 1 }]}
      >
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}>
          <Path d="M12 5v14M5 12h14" stroke={p.texteDoux} strokeWidth={2.6} strokeLinecap="round" />
        </Svg>
      </Pressable>
      <Modal visible={ouvert} transparent animationType="fade" onRequestClose={() => setOuvert(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOuvert(false)} accessibilityRole="button" accessibilityLabel="Fermer le menu" />
        <View accessibilityViewIsModal style={[styles.panneau, { top: haut + 48, backgroundColor: p.surface, borderColor: p.traitFort }]}>
          <Text style={[typo.micro, { color: p.texteDoux, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 2 }]}>ENREGISTRER UNE ACTIVITÉ</Text>
          {SPORTS_MENU.map((s) => (
            <Pressable
              key={s.nom}
              onPress={() => choisir(s)}
              accessibilityRole="button"
              accessibilityLabel={`${s.nom}${s.phrase ? `, ${s.phrase}` : ', saisie à la main'}`}
              style={({ pressed }) => [styles.ligne, pressed && { backgroundColor: p.surface2 }]}
            >
              <View style={[styles.point, { backgroundColor: couleurSport(p, s.famille === 'autre' ? s.type : s.famille) }]} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={[typo.corpsFort, { color: p.texte }]}>{s.nom}</Text>
                {s.phrase ? <Text numberOfLines={1} style={[typo.micro, { color: p.texteDoux }]}>{s.phrase}</Text> : null}
              </View>
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  rond: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  panneau: { position: 'absolute', right: 12, width: 260, borderWidth: 1, borderRadius: rayon.bloc, overflow: 'hidden', paddingBottom: 6 },
  ligne: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, marginHorizontal: 6, borderRadius: 14 },
  point: { width: 10, height: 10, borderRadius: 5 },
});
