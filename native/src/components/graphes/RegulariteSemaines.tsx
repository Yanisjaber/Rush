import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LigneSemaines } from '@/data/bilan/tout';
import { couleurSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La régularité de tout l'historique : une ligne par année, une case par semaine (53), la couleur est celle du sport dominant de la semaine
// et sa force suit la charge ; à droite, le nombre de semaines actives de l'année. Les semaines hors période ne sont pas dessinées.
interface Props {
  lignes: LigneSemaines[];
  /** La semaine touchée (ligne de 0 à n, case de 0 à 52), ou null : sa case est cerclée, les autres s'atténuent. */
  selection: { mois: number; jour: number } | null;
  onSelection: (s: { mois: number; jour: number } | null) => void;
  /** Phrase lue par VoiceOver à la place du dessin. */
  etiquette: string;
}

const OPACITES = [1, 0.35, 0.6, 1];

export function RegulariteSemaines({ lignes, selection, onSelection, etiquette }: Props) {
  const p = usePalette();
  // Cases en simples vues (530 boutons ralentissaient l'écran) : un seul capteur par ligne retrouve la case touchée d'après sa position ; bouger de plus de 8 pt = défilement
  const largeurs = useRef<number[]>([]);
  const depart = useRef<{ x: number; y: number } | null>(null);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={etiquette} style={styles.liste}>
      {lignes.map((l, i) => (
        <View key={l.annee} style={styles.ligne}>
          <Text numberOfLines={1} style={[typo.micro, styles.annee, { color: p.texteMuet }]}>{`'${String(l.annee).slice(2)}`}</Text>
          <View
            style={styles.semaines}
            onLayout={(e) => {
              largeurs.current[i] = e.nativeEvent.layout.width;
            }}
            onTouchStart={(e) => {
              depart.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
            }}
            onTouchEnd={(e) => {
              const d = depart.current;
              depart.current = null;
              const w = largeurs.current[i];
              if (!d || !w || Math.abs(e.nativeEvent.pageX - d.x) > 8 || Math.abs(e.nativeEvent.pageY - d.y) > 8) return;
              const s = Math.min(52, Math.max(0, Math.floor((e.nativeEvent.locationX / w) * 53)));
              if (l.cases[s]?.vide) return;
              onSelection(selection?.mois === i && selection.jour === s ? null : { mois: i, jour: s });
            }}
          >
            {l.cases.map((c, s) => {
              const choisie = selection?.mois === i && selection.jour === s;
              return (
                <View
                  key={s}
                  pointerEvents="none"
                  style={[
                    styles.case,
                    {
                      backgroundColor: c.vide ? 'transparent' : c.intensite && c.famille ? couleurSport(p, c.famille) : p.surface2,
                      opacity: selection && !choisie ? 0.35 : c.intensite ? (OPACITES[c.intensite] ?? 1) : 1,
                    },
                    choisie ? { borderWidth: 1.5, borderColor: p.texte } : null,
                  ]}
                />
              );
            })}
          </View>
          <Text numberOfLines={1} style={[typo.micro, styles.nombre, { color: p.texte, textTransform: 'none' }]}>{l.actives} s</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  liste: { gap: 6 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  annee: { width: 26, textAlign: 'left' }, // « 17 » à « 26 » sur une seule ligne
  semaines: { flex: 1, flexDirection: 'row', gap: 1 },
  // Plus hautes que larges : 53 semaines tiennent à peine sur la largeur, mais la hauteur est libre
  case: { flex: 1, aspectRatio: 0.5, borderRadius: 1.5 },
  nombre: { width: 38, textAlign: 'right', fontVariant: ['tabular-nums'], fontFamily: police.texte600 },
});
