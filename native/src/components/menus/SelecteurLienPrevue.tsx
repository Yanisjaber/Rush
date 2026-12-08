import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/ui/Bouton';
import type { LienPrevue } from '@/hooks/useLienPrevue';
import { formatDateCourte, formatDuree, formatKm } from '@/data/outils/format';
import { avecAlpha, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La pastille « Lien » de l'écran de modification d'une sortie (maquette 4 du 8 déc. 2026) et la feuille qui s'ouvre dessous : les séances prévues du même sport à 7 jours près.
// iOS pose déjà la pastille dans une capsule de verre : sans fond ni contour à nous quand rien n'est lié. un chaînon (maquette 4 + icône choisie par Yanis le 8 déc.) ; il se remplit de la couleur du sport quand une séance prévue est reliée. La séance déjà reliée (même par l'app toute seule) est cochée à l'ouverture.
export function SelecteurLienPrevue({ lien, couleur }: { lien: LienPrevue; couleur: string }) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const [ouvert, setOuvert] = useState(false);
  const liee = lien.selection != null;
  const choisir = (id: string | null) => {
    lien.choisir(id);
    setOuvert(false);
  };
  return (
    <>
      <Pressable
        onPress={() => setOuvert(true)}
        accessibilityRole="button"
        accessibilityLabel={liee ? 'Séance prévue liée. Changer' : 'Lier à une séance prévue'}
        style={[styles.pastille, liee ? { backgroundColor: couleur } : null]}
      >
        {/* Le chaînon : noir quand rien n'est lié, blanc sur la couleur du sport quand une séance est liée */}
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke={liee ? p.encreSurCouleur : p.texte} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke={liee ? p.encreSurCouleur : p.texte} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Pressable>
      <Modal visible={ouvert} transparent animationType="fade" onRequestClose={() => setOuvert(false)}>
        <Pressable accessibilityLabel="Fermer" accessibilityRole="button" onPress={() => setOuvert(false)} style={styles.fond} />
        <View accessibilityViewIsModal style={[styles.feuille, { backgroundColor: p.surface, borderColor: p.traitFort, paddingBottom: bas + 16 }]}>
          <View style={[styles.poignee, { backgroundColor: p.traitFort }]} />
          <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>
            Lier à une séance prévue
          </Text>
          <Text style={[typo.petit, { color: p.texteDoux }]}>Même sport, 7 jours avant et après. Les séances déjà liées à une autre sortie ne sont pas proposées.</Text>
          <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: 8, paddingVertical: 4 }} showsVerticalScrollIndicator={false}>
            {!lien.pret ? <Text style={[typo.corps, { color: p.texteDoux }]}>Chargement…</Text> : null}
            {lien.pret && lien.candidates.length === 0 ? <Text style={[typo.corps, { color: p.texteDoux }]}>Aucune séance prévue du même sport à proximité.</Text> : null}
            {lien.candidates.map((c) => {
              const choisie = c.id === lien.selection;
              const detail = [Number(c.duration) > 0 ? formatDuree(Number(c.duration) * 60) : null, Number(c.km) > 0 ? `${formatKm(Number(c.km))} km` : null].filter(Boolean).join(' · ');
              return (
                <Pressable
                  key={c.id}
                  onPress={() => choisir(c.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: choisie }}
                  accessibilityLabel={`${c.name || 'Séance prévue'}, ${formatDateCourte(c.date)}${detail ? `, ${detail}` : ''}${choisie && lien.autoAOuverture === c.id ? ', liée automatiquement' : ''}`}
                  style={[styles.ligne, choisie ? { backgroundColor: avecAlpha(couleur, 0.14), borderColor: couleur, borderWidth: 2 } : { backgroundColor: p.surface2, borderColor: p.trait, borderWidth: 1 }]}
                >
                  <View style={[styles.rond, choisie ? { backgroundColor: couleur, borderColor: couleur } : { borderColor: p.traitFort }]}>
                    {choisie ? <Text style={{ color: p.encreSurCouleur, fontSize: 13, lineHeight: 15 }}>✓</Text> : null}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typo.corpsFort, { color: p.texte }]} numberOfLines={1}>
                      {c.name || 'Séance prévue'}
                      {choisie && lien.autoAOuverture === c.id ? '  · liée auto' : ''}
                    </Text>
                    {detail ? <Text style={[typo.petit, { color: p.texteDoux }]}>{detail}</Text> : null}
                  </View>
                  <Text style={[typo.petit, { color: p.texteDoux }]}>{formatDateCourte(c.date)}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Bouton variante="discret" onPress={() => choisir(null)}>
            Aucune séance prévue
          </Bouton>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pastille: { width: 36, height: 36, borderRadius: rayon.rond, alignItems: 'center', justifyContent: 'center' },
  fond: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  feuille: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 1, borderTopLeftRadius: rayon.bloc, borderTopRightRadius: rayon.bloc, padding: 16, gap: 10 },
  poignee: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2 },
  ligne: { minHeight: 56, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 10 },
  rond: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
