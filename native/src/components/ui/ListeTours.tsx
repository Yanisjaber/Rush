import { useEffect, useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import type { LigneTour } from '@/data/calendrier/seance-detail';
import { avecAlpha, espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les tours (laps) d'une sortie : numéro, temps, nom et distance, allure ou vitesse. Trois états : chargement, erreur (un message), liste ou « pas de tour ».
interface Props {
  lignes: LigneTour[];
  chargement: boolean;
  erreur: string;
  /** Le tour touché (position dans `lignes`) : sa ligne est surlignée de la couleur du sport. Toucher une ligne le choisit aussi. */
  selection?: number | null;
  onSelect?: (i: number | null) => void;
  couleur?: string;
  /** Ce qui s'écrit à droite de chaque ligne (la donnée choisie : allure, cœur, puissance) ; sans lui, le rythme du tour. */
  valeurs?: string[];
}

/** La liste montre 5 tours à la fois : au-delà, elle défile dans son cadre. */
const TOURS_VISIBLES = 5;
const HAUT_TOUR = 56;

export function ListeTours({ lignes, chargement, erreur, selection = null, onSelect, couleur, valeurs }: Props) {
  const p = usePalette();
  const defile = useRef<ScrollViewInstance>(null);
  // Un tour touché sur le graphe : la liste le ramène dans la fenêtre (en deuxième position quand c'est possible)
  useEffect(() => {
    if (selection != null) defile.current?.scrollTo({ y: Math.max(0, (selection - 1) * HAUT_TOUR), animated: true });
  }, [selection]);
  if (chargement) {
    return (
      <View accessible accessibilityLabel="Chargement des tours" style={styles.attente}>
        <ActivityIndicator color={p.texteDoux} />
        <Text style={[typo.petit, { color: p.texteDoux }]}>Chargement des tours…</Text>
      </View>
    );
  }
  if (erreur) return <Text style={[typo.corps, { color: p.texteDoux }]}>{erreur}</Text>;
  if (!lignes.length) return <Text style={[typo.corps, { color: p.texteDoux }]}>Pas de tour sur cette séance. Ils apparaissent quand ta montre en marque (bouton « lap »).</Text>;
  return (
    <View style={[styles.liste, { backgroundColor: p.surface }]}>
      <ScrollView ref={defile} nestedScrollEnabled style={lignes.length > TOURS_VISIBLES ? { height: TOURS_VISIBLES * HAUT_TOUR } : undefined} showsVerticalScrollIndicator={lignes.length > TOURS_VISIBLES}>
      {lignes.map((l, i) => {
        const choisi = selection === i;
        const droite = valeurs ? valeurs[i] : l.rythme;
        return (
          <Pressable
            key={l.cle}
            onPress={onSelect ? () => onSelect(choisi ? null : i) : undefined}
            accessibilityRole={onSelect ? 'button' : undefined}
            accessibilityState={{ selected: choisi }}
            accessibilityLabel={`Tour ${l.numero}${l.nom ? `, ${l.nom}` : ''}, ${l.duree}${l.distance ? `, ${l.distance}` : ''}${droite ? `, ${droite}` : ''}`}
            style={[styles.tour, i > 0 && !choisi && { borderTopColor: p.trait, borderTopWidth: StyleSheet.hairlineWidth }, choisi && couleur ? { backgroundColor: avecAlpha(couleur, 0.14), marginHorizontal: -espace.e2, paddingHorizontal: espace.e2, borderRadius: 10 } : null]}
          >
            <Text style={[typo.petit, styles.numero, { color: choisi && couleur ? couleur : p.texteDoux }]}>{l.numero}</Text>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.duree, { color: p.texte }]}>{l.duree}</Text>
              {l.nom || l.distance ? (
                <Text numberOfLines={1} style={[typo.petit, { color: p.texteDoux }]}>
                  {[l.nom, l.distance].filter(Boolean).join(' · ')}
                </Text>
              ) : null}
            </View>
            {droite ? <Text style={[typo.corpsFort, { color: choisi && couleur ? couleur : p.texte }]}>{droite}</Text> : null}
          </Pressable>
        );
      })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  attente: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  liste: { borderRadius: 14, paddingHorizontal: espace.e3 },
  tour: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, height: HAUT_TOUR, paddingVertical: 6 },
  numero: { width: 24, fontFamily: police.texte600, fontVariant: ['tabular-nums'] },
  duree: { fontFamily: police.titre700, fontSize: 18, lineHeight: 22, fontVariant: ['tabular-nums'] },
});
