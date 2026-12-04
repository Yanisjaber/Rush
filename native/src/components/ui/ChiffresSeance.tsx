import { StyleSheet, Text, View } from 'react-native';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les trois infos principales de la séance de muscu, en gros : la durée, le nombre de séries et le tonnage.
// Même carte que les widgets ; la couleur du sport tient dans la pastille de l'étiquette.
interface Props {
  duree: string;
  series: string;
  tonnage: string;
  /** Un petit texte au-dessus (« SÉANCE EN COURS », « PRÊT À COMMENCER »). */
  etiquette: string;
  sport?: string;
}

export function ChiffresSeance({ duree, series, tonnage, etiquette, sport = 'muscu' }: Props) {
  const p = usePalette();
  const colonnes = [
    { cle: 'duree', nom: 'Durée', valeur: duree, unite: '' },
    { cle: 'series', nom: 'Séries', valeur: series, unite: '' },
    { cle: 'tonnage', nom: 'Tonnage', valeur: tonnage, unite: 'kg' },
  ];
  return (
    <View accessible accessibilityLabel={`${etiquette}. Durée ${duree}. ${series} séries. Tonnage ${tonnage} kilos.`} style={[styles.carte, { backgroundColor: fondCarte(p) }]}>
      {etiquette ? (
        <View style={styles.ligneEtiquette}>
        <View style={[styles.pastille, { backgroundColor: couleurSport(p, sport) }]} />
        <Text numberOfLines={1} style={[typo.micro, { color: p.texteDoux }]}>
          {etiquette}
        </Text>
      </View>
      ) : null}
      <View style={styles.colonnes}>
        {colonnes.map((c) => (
          <View key={c.cle} style={styles.colonne}>
            <Text numberOfLines={1} style={[typo.petit, { color: p.texteDoux }]}>
              {c.nom}
            </Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} maxFontSizeMultiplier={1.2} style={[styles.valeur, { color: p.texte }]}>
              {c.valeur}
              {c.unite ? <Text style={[typo.corpsFort, { color: p.texteDoux }]}> {c.unite}</Text> : null}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.bloc, padding: espace.e4, gap: espace.e3 },
  ligneEtiquette: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pastille: { width: 8, height: 8, borderRadius: 4 },
  colonnes: { flexDirection: 'row', gap: espace.e3 },
  colonne: { flex: 1, gap: 2 },
  valeur: { fontFamily: police.titre800, fontSize: 36, lineHeight: 42, fontVariant: ['tabular-nums'] },
});
