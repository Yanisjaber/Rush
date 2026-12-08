import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { CaseRegularite } from '@/data/bilan/synthese';
import { couleurSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La régularité mois par mois : une ligne par mois, une case par jour (les jours sont alignés d'une ligne à l'autre), la couleur est celle du sport dominant du jour
// et sa force suit la charge ; à droite, le nombre de jours actifs du mois. Les mois à venir ne sont pas dessinés (`dernierMois`).
interface Props {
  parMois: { cases: CaseRegularite[]; actifs: number }[];
  /** Dernier mois affiché (0 à 11) : le mois en cours pour l'année en cours, 11 pour une année passée. */
  dernierMois: number;
  /** Le jour touché (mois de 0 à 11, jour de 0 à 30), ou null : sa case est cerclée, les autres s'atténuent. */
  selection?: { mois: number; jour: number } | null;
  onSelection?: (jour: { mois: number; jour: number } | null) => void;
  /** Phrase lue par VoiceOver à la place du dessin. */
  etiquette: string;
}

const LETTRES = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const OPACITES = [1, 0.35, 0.6, 1];

export function RegulariteMois({ parMois, dernierMois, selection = null, onSelection, etiquette }: Props) {
  const p = usePalette();
  // Les cases sont de simples vues (372 boutons ralentissaient l'écran) : un seul capteur par ligne retrouve la case touchée d'après sa position.
  // Un toucher qui bouge de plus de 8 pt est un défilement, pas un choix.
  const largeurs = useRef<number[]>([]);
  const depart = useRef<{ x: number; y: number } | null>(null);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={etiquette} style={styles.liste}>
      {parMois.slice(0, dernierMois + 1).map((m, i) => (
        <View key={i} style={styles.ligne}>
          <Text style={[typo.micro, styles.mois, { color: p.texteMuet }]}>{LETTRES[i]}</Text>
          <View
            style={styles.jours}
            onLayout={(e) => {
              largeurs.current[i] = e.nativeEvent.layout.width;
            }}
            onTouchStart={(e) => {
              depart.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
            }}
            onTouchEnd={(e) => {
              const d = depart.current;
              depart.current = null;
              const l = largeurs.current[i];
              if (!onSelection || !d || !l || Math.abs(e.nativeEvent.pageX - d.x) > 8 || Math.abs(e.nativeEvent.pageY - d.y) > 8) return;
              const jour = Math.min(30, Math.max(0, Math.floor((e.nativeEvent.locationX / l) * 31)));
              const c = m.cases[jour];
              if (!c || c.vide) return;
              onSelection(selection?.mois === i && selection.jour === jour ? null : { mois: i, jour });
            }}
          >
            {Array.from({ length: 31 }, (_, d) => {
              const c = m.cases[d];
              const choisie = selection?.mois === i && selection.jour === d;
              return (
                <View
                  key={d}
                  pointerEvents="none"
                  style={[
                    styles.case,
                    {
                      backgroundColor: !c || c.vide ? 'transparent' : c.intensite && c.famille ? couleurSport(p, c.famille) : p.surface2,
                      opacity: selection && !choisie ? 0.35 : c?.intensite ? (OPACITES[c.intensite] ?? 1) : 1,
                    },
                    choisie ? { borderWidth: 1.5, borderColor: p.texte } : null,
                  ]}
                />
              );
            })}
          </View>
          <Text style={[typo.micro, styles.nombre, { color: p.texte, textTransform: 'none' }]}>{m.actifs} j</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  liste: { gap: 2 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  mois: { width: 14, textAlign: 'center' },
  jours: { flex: 1, flexDirection: 'row', gap: 1 },
  case: { flex: 1, aspectRatio: 1, borderRadius: 2 },
  nombre: { width: 26, textAlign: 'right', fontVariant: ['tabular-nums'], fontFamily: police.texte600 },
});
