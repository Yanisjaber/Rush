import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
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
  /** Bouton pause / reprise à côté de la durée (absent : pas de bouton). */
  enPause?: boolean;
  onPause?: () => void;
  /** La FC de la ceinture (bpm) : une ligne « ♥ 142 bpm » en haut de la carte ; absent : rien (réglage « Cardio Bluetooth » éteint), null : ceinture pas encore reliée. */
  fc?: number | null;
}

const ECART = 8; // l'écart de chaque côté d'un filet (le même que `gap` de la ligne)

export function ChiffresSeance({ duree, series, tonnage, etiquette = '', sport = 'muscu', corps, onCorps, enPause = false, onPause, fc }: Props) {
  const p = usePalette();
  const couleur = couleurSport(p, sport);
  // Trois parts de MÊME largeur, mesurées : (largeur de la ligne − les filets et les écarts) ÷ nombre de parts
  const [largeur, setLargeur] = useState(0);
  const parts = corps ? 3 : 2;
  const part = largeur > 0 ? Math.floor((largeur - (parts - 1) * (StyleSheet.hairlineWidth + 2 * ECART)) / parts) : undefined;
  const largeurPart = part == null ? { flex: 1 } : { width: part };
  const surMesure = (e: LayoutChangeEvent) => setLargeur(Math.round(e.nativeEvent.layout.width));
  return (
    <View accessible accessibilityLabel={`${etiquette ? `${etiquette}. ` : ''}Durée ${duree}. ${series} séries. Tonnage ${tonnage} kilos.`} style={[styles.carte, { backgroundColor: fondCarte(p) }]}>
      {etiquette ? (
        <View style={styles.ligneEtiquette}>
          <View style={[styles.pastille, { backgroundColor: couleur }]} />
          <Text numberOfLines={1} style={[typo.micro, { color: p.texteDoux }]}>{etiquette}</Text>
        </View>
      ) : null}
      {fc !== undefined ? (
        <View style={styles.ligneEtiquette} accessible accessibilityLabel={fc == null ? 'Ceinture cardio pas encore reliée' : `Fréquence cardiaque ${fc} battements par minute`}>
          <Svg width={14} height={14} viewBox="0 0 24 24" accessible={false}><Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={p.danger} /></Svg>
          <Text style={[typo.micro, { color: p.texte }]}>{fc == null ? 'Ceinture non reliée' : `${fc} bpm`}</Text>
        </View>
      ) : null}
      <View style={styles.ligne} onLayout={surMesure}>
        <View style={[styles.duree, largeurPart]}>
          <View style={styles.titreDuree}>
            <Text style={[typo.micro, styles.titreGrand, { color: couleur }]}>{enPause ? 'EN PAUSE' : 'DURÉE'}</Text>
            {onPause ? (
              <Pressable onPress={onPause} accessibilityRole="button" accessibilityLabel={enPause ? 'Reprendre la séance' : 'Mettre la séance en pause'} hitSlop={10} style={({ pressed }) => [styles.pause, { borderColor: couleur }, pressed && { opacity: 0.6 }]}>
                {enPause ? (
                  <Svg width={10} height={10} viewBox="0 0 24 24" accessible={false}><Path d="M7 4l13 8-13 8z" fill={couleur} /></Svg>
                ) : (
                  <Svg width={10} height={10} viewBox="0 0 24 24" accessible={false}><Path d="M6 4h4v16H6zM14 4h4v16h-4z" fill={couleur} /></Svg>
                )}
              </Pressable>
            ) : null}
          </View>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} maxFontSizeMultiplier={1.2} style={[styles.grand, { color: p.texte, opacity: enPause ? 0.5 : 1 }]}>{duree}</Text>
        </View>
        <View style={[styles.filet, { backgroundColor: p.trait }]} />
        <View style={[styles.droite, largeurPart]}>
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
          <Pressable onPress={onCorps} accessibilityRole="button" accessibilityLabel="Muscles travaillés : ouvrir le détail" hitSlop={8} style={({ pressed }) => [styles.corps, largeurPart, pressed && { opacity: 0.6 }]}>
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
  ligne: { flexDirection: 'row', alignItems: 'center', gap: ECART },
  duree: { minWidth: 0, alignItems: 'center' },
  titreDuree: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pause: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  grand: { fontFamily: police.titre800, fontSize: 38, lineHeight: 42, marginTop: -4, fontVariant: ['tabular-nums'] },
  // Le titre colle à son chiffre (pas d'air entre les deux), mais plus grand
  titreGrand: { fontSize: 14, lineHeight: 16, letterSpacing: 1.2 },
  titrePetit: { fontSize: 12, lineHeight: 14, letterSpacing: 1.2 },
  centre: { alignItems: 'center' },
  vignette: { width: '100%', maxWidth: 84 },
  filet: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  droite: { minWidth: 0, gap: espace.e3, alignItems: 'center' },
  moyen: { fontFamily: police.titre800, fontSize: 26, lineHeight: 30, fontVariant: ['tabular-nums'] },
  corps: { minWidth: 0, alignItems: 'center', justifyContent: 'center' },
});
