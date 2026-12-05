import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les trois infos principales de la séance de muscu : la durée en très gros à gauche, les séries et le tonnage empilés à droite.
// Facultatif : une petite vignette du corps tout à droite (les muscles travaillés), qu'on touche pour ouvrir la page des muscles.
// Même carte que les widgets ; la couleur du sport tient dans la pastille de l'étiquette (si on en met une).
interface Props {
  duree: string;
  series: string;
  tonnage: string;
  /** Un petit texte au-dessus (« PRÊT À COMMENCER ») ; vide, rien n'est écrit. */
  etiquette?: string;
  sport?: string;
  /** La vignette du corps, et ce qui se passe quand on la touche. */
  corps?: ReactNode;
  onCorps?: () => void;
}

export function ChiffresSeance({ duree, series, tonnage, etiquette = '', sport = 'muscu', corps, onCorps }: Props) {
  const p = usePalette();
  const couleur = couleurSport(p, sport);
  return (
    <View accessible accessibilityLabel={`${etiquette ? `${etiquette}. ` : ''}Durée ${duree}. ${series} séries. Tonnage ${tonnage} kilos.`} style={[styles.carte, { backgroundColor: fondCarte(p) }]}>
      {etiquette ? (
        <View style={styles.ligneEtiquette}>
          <View style={[styles.pastille, { backgroundColor: couleur }]} />
          <Text numberOfLines={1} style={[typo.micro, { color: p.texteDoux }]}>{etiquette}</Text>
        </View>
      ) : null}
      <View style={styles.ligne}>
        <View style={styles.duree}>
          <Text style={[typo.micro, styles.titreGrand, { color: couleur }]}>DURÉE</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} maxFontSizeMultiplier={1.2} style={[styles.grand, { color: p.texte }]}>{duree}</Text>
        </View>
        <View style={[styles.filet, { backgroundColor: p.trait }]} />
        <View style={styles.droite}>
          <View style={styles.centre}>
            <Text style={[typo.micro, styles.titrePetit, { color: p.texteDoux }]}>SÉRIES</Text>
            <Text numberOfLines={1} style={[styles.moyen, { color: p.texte }]}>{series}</Text>
          </View>
          <View style={styles.centre}>
            <Text style={[typo.micro, styles.titrePetit, { color: p.texteDoux }]}>TONNAGE</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.2} style={[styles.moyen, { color: p.texte }]}>
              {tonnage}
              <Text style={[typo.petit, { color: p.texteDoux }]}> kg</Text>
            </Text>
          </View>
        </View>
        {corps ? <View style={[styles.filet, { backgroundColor: p.trait }]} /> : null}
        {corps ? (
          <Pressable onPress={onCorps} accessibilityRole="button" accessibilityLabel="Muscles travaillés : ouvrir le détail" hitSlop={8} style={({ pressed }) => [styles.corps, pressed && { opacity: 0.6 }]}>
            <View style={styles.vignette}>{corps}</View>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.bloc, paddingVertical: espace.e5, paddingHorizontal: espace.e5, gap: espace.e3 },
  ligneEtiquette: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pastille: { width: 8, height: 8, borderRadius: 4 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  duree: { flex: 1, flexBasis: 0, minWidth: 0, alignItems: 'center' },
  grand: { fontFamily: police.titre800, fontSize: 38, lineHeight: 42, marginTop: -4, fontVariant: ['tabular-nums'] },
  // Le titre colle à son chiffre (pas d'air entre les deux), mais plus grand
  titreGrand: { fontSize: 14, lineHeight: 16, letterSpacing: 1.2 },
  titrePetit: { fontSize: 12, lineHeight: 14, letterSpacing: 1.2 },
  centre: { alignItems: 'center' },
  vignette: { width: '100%', maxWidth: 84 },
  filet: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  droite: { flex: 1, flexBasis: 0, minWidth: 0, gap: espace.e3, alignItems: 'center' },
  moyen: { fontFamily: police.titre800, fontSize: 26, lineHeight: 30, fontVariant: ['tabular-nums'] },
  corps: { flex: 1, flexBasis: 0, minWidth: 0, alignItems: 'center', justifyContent: 'center' },
});
