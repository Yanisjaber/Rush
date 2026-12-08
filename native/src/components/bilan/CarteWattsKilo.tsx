import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon, Path } from 'react-native-svg';
import { Bloc } from '@/components/feuilles/Bloc';
import { useWattsKilo } from '@/hooks/useWattsKilo';
import { formatNum } from '@/data/outils/format';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le widget « Watts par kilo », en bas de l'onglet Records du vélo : tes W/kg d'aujourd'hui, l'écart sur un an et une mini-courbe. Un toucher ouvre la page dédiée (tableau année par année et courbe mensuelle).
interface Props {
  couleur: string;
}

const L = 120;
const H = 44;
const nombre = (v: number, d = 2): string => formatNum(v, d);

export function CarteWattsKilo({ couleur }: Props) {
  const p = usePalette();
  const router = useRouter();
  const { suivi, pesees, chargement, erreur } = useWattsKilo(true);
  if ((chargement || erreur) && !suivi.length) return null;
  if (!suivi.length) {
    // Des sorties avec puissance mais pas de poids à leur époque : on le dit, plutôt que de se taire
    return (
      <Bloc titre="Watts par kilo">
        <Text style={[typo.corps, { color: p.texteDoux }]}>
          {pesees.length ? 'Pas encore de W/kg : il faut une pesée à moins de deux mois d’un effort de 20 minutes.' : 'Pas encore de W/kg : ajoute ton poids dans Santé, ou importe Apple Santé dans Réglages › Connexions.'}
        </Text>
      </Bloc>
    );
  }
  const dernier = suivi[suivi.length - 1];
  // Le point d'il y a un an (le plus proche), pour l'écart
  const cible = Date.parse(dernier.iso) - 365 * 86400000;
  const avant = suivi.reduce((m, s) => (Math.abs(Date.parse(s.iso) - cible) < Math.abs(Date.parse(m.iso) - cible) ? s : m), suivi[0]);
  const ecart = Date.parse(dernier.iso) - Date.parse(avant.iso) > 300 * 86400000 ? Math.round((dernier.wkg - avant.wkg) * 100) / 100 : null;
  // La mini-courbe : les 24 derniers mois
  const pts = suivi.slice(-24);
  const vals = pts.map((s) => s.wkg);
  const min = Math.min(...vals);
  const max = Math.max(...vals, min + 0.2);
  const x = (i: number) => 2 + (pts.length === 1 ? 0 : (i / (pts.length - 1)) * (L - 4));
  const y = (v: number) => H - 4 - ((v - min) / (max - min)) * (H - 8);
  const ligne = pts.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s.wkg).toFixed(1)}`).join(' ');
  const aire = `${x(0).toFixed(1)},${H} ${pts.map((s, i) => `${x(i).toFixed(1)},${y(s.wkg).toFixed(1)}`).join(' ')} ${x(pts.length - 1).toFixed(1)},${H}`;
  return (
    <Pressable
      onPress={() => router.push('/watts-kilo')}
      accessibilityRole="button"
      accessibilityLabel={`Watts par kilo : ${nombre(dernier.wkg)}, FTP ${dernier.ftp} watts, ${nombre(dernier.poids, 1)} kilos${ecart != null ? `, ${ecart >= 0 ? 'plus' : 'moins'} ${nombre(Math.abs(ecart))} sur un an` : ''}. Ouvrir le détail`}
    >
      <Bloc titre="Watts par kilo">
        <View style={styles.ligne}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: police.titre800, fontSize: 34, lineHeight: 38, color: couleur }}>
              {nombre(dernier.wkg)} <Text style={[typo.corps, { color: p.texteDoux }]}>W/kg</Text>
            </Text>
            <Text style={[typo.petit, { color: p.texteDoux }]}>
              FTP {dernier.ftp} W · {nombre(dernier.poids, 1)} kg{ecart != null ? ` · ${ecart >= 0 ? '▲ +' : '▼ −'}${nombre(Math.abs(ecart))} en un an` : ''}
            </Text>
          </View>
          {pts.length > 1 ? (
            <Svg width={L} height={H} viewBox={`0 0 ${L} ${H}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Polygon points={aire} fill={couleur} fillOpacity={0.14} />
              <Path d={ligne} fill="none" stroke={couleur} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            </Svg>
          ) : null}
          <Text style={[typo.titre3, { color: p.texteMuet }]}>›</Text>
        </View>
      </Bloc>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
