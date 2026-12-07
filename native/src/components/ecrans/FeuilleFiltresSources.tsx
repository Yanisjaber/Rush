import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/ui/Bouton';
import { SelecteurSegments } from '@/components/ui/SelecteurSegments';
import { CATEGORIES, nbFiltresActifs, SANS_FILTRE, type Categorie, type FiltresSources } from '@/data/connexions/sources';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La feuille du bouton de filtre de l'écran Connexions : l'état de la source et sa catégorie (course, vélo, natation, muscu…). Les choix s'appliquent tout de suite derrière la feuille.
interface Props {
  ouvert: boolean;
  filtres: FiltresSources;
  /** Combien de sources restent avec ces filtres (écrit sur le bouton du bas). */
  nbResultats: number;
  onChange: (f: FiltresSources) => void;
  onFermer: () => void;
}

const ETATS: { cle: FiltresSources['etat']; nom: string }[] = [
  { cle: 'tous', nom: 'Toutes' },
  { cle: 'connecte', nom: 'Connectées' },
  { cle: 'disponible', nom: 'Disponibles' },
  { cle: 'bientot', nom: 'Bientôt' },
];
const TOUTES = 'toutes';

export function FeuilleFiltresSources({ ouvert, filtres, nbResultats, onChange, onFermer }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const etiquette = (t: string) => <Text style={[typo.petit, { color: p.texteDoux, paddingLeft: 4, fontFamily: police.texte600 }]}>{t}</Text>;
  return (
    <Modal visible={ouvert} transparent animationType="fade" onRequestClose={onFermer}>
      <Pressable accessibilityLabel="Fermer" accessibilityRole="button" onPress={onFermer} style={styles.fond} />
      <View style={styles.conteneur} pointerEvents="box-none">
        <View style={[styles.feuille, { backgroundColor: p.surface2, borderColor: p.traitFort, paddingBottom: bas + espace.e4 }]}>
          <View style={[styles.poignee, { backgroundColor: p.traitFort }]} />
          <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>
            Filtrer les sources
          </Text>
          <ScrollView showsVerticalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: espace.e3, paddingBottom: espace.e2 }}>
            {etiquette('État')}
            <SelecteurSegments options={ETATS.map((e) => ({ cle: e.cle, libelle: e.nom }))} choix={filtres.etat} onChoix={(c) => onChange({ ...filtres, etat: c as FiltresSources['etat'] })} />
            {etiquette('Catégorie')}
            <View accessibilityRole="radiogroup" accessibilityLabel="Filtrer par catégorie" style={styles.grille}>
              {[{ cle: TOUTES, nom: 'Toutes les catégories' }, ...CATEGORIES.map((c) => ({ cle: c as string, nom: c }))].map((v) => {
                const actif = (filtres.categorie ?? TOUTES) === v.cle;
                return (
                  <Pressable
                    key={v.cle}
                    onPress={() => onChange({ ...filtres, categorie: v.cle === TOUTES ? null : (v.cle as Categorie) })}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: actif }}
                    accessibilityLabel={v.nom}
                    style={[styles.choix, { borderColor: actif ? p.texte : p.contourChamp, backgroundColor: actif ? p.texte : 'transparent' }]}
                  >
                    <Text numberOfLines={2} style={[typo.petit, styles.texteChoix, { color: actif ? p.fond : p.texte }]}>
                      {v.nom}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          <Bouton onPress={onFermer}>{nbResultats === 0 ? 'Aucune source' : `Afficher ${nbResultats} source${nbResultats > 1 ? 's' : ''}`}</Bouton>
          {nbFiltresActifs(filtres) > 0 ? (
            <Bouton variante="discret" onPress={() => onChange(SANS_FILTRE)}>
              Réinitialiser les filtres
            </Bouton>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.55)' },
  conteneur: { flex: 1, justifyContent: 'flex-end' },
  feuille: { maxHeight: '92%', borderTopWidth: 1, borderTopLeftRadius: rayon.bloc, borderTopRightRadius: rayon.bloc, paddingHorizontal: espace.e4, paddingTop: 10, gap: espace.e3 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: espace.e2 },
  choix: { width: '48.5%', flexGrow: 1, minHeight: 44, borderWidth: 1.5, borderRadius: rayon.rond, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' },
  texteChoix: { fontFamily: police.texte600, textAlign: 'center' },
  poignee: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 4 },
});
