import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { rayon, espace } from '@/theme/couleurs';
import { styleRelevee } from '@/theme/relevee';
import { couleurSport } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { useRemplir } from '@/components/ui/taille';
import { usePalette } from '@/theme/usePalette';

// Le bloc héros : le grand chiffre d'un écran (J-63, un temps, un pourcentage) sur une surface relevée
// (un ton au-dessus du fond, filet fin, reflet en haut : voir theme/relevee.ts). Le nom du composant vient de l'ancien look « dossard »,
// qui n'existe plus. La couleur du sport tient dans une petite pastille devant l'étiquette.
// Tout est du texte brut : React Native n'interprète aucun HTML.
// taille : 'l' (grand, avec place pour le chiffre) ou 'm' (bandeau bas comme celui de Muscu : le texte à gauche, le chiffre à droite).
// compact : état vide (« aucun objectif »), juste le titre et le détail.
interface Props {
  etiquette?: string;
  nom?: string;
  valeur?: string;
  /** Une unité écrite en petit à côté du grand chiffre (« km »). */
  uniteValeur?: string;
  detail?: string;
  /** Clé de sport (course, velo…) : donne la couleur de la pastille devant l'étiquette. Sans sport : pas de pastille. */
  sport?: string;
  taille?: 'l' | 'm';
  /** Taille maximale du grand chiffre (112 par défaut en taille l). Pour un bloc plus petit, sans changer les autres. */
  chiffreMax?: number;
  compact?: boolean;
  /** Bandeau (taille m) seulement : un dessin à droite, à la place du grand chiffre. */
  icone?: ReactNode;
  children?: ReactNode;
}

const TAILLE_MAX = { l: 112, m: 44 } as const;
const TAILLE_MIN = 28;

export function Dossard({ etiquette, nom, valeur, uniteValeur, detail, sport, taille = 'l', chiffreMax, compact = false, icone, children }: Props) {
  const p = usePalette();
  const remplir = useRemplir();
  const max = chiffreMax ?? TAILLE_MAX[taille];
  const cadre = styleRelevee(p);

  // VoiceOver lit le bloc comme un seul élément, dans l'ordre logique.
  const libelle = [etiquette, nom, valeur, uniteValeur, detail].filter(Boolean).join('. ');

  // L'étiquette en micro-capitales, avec la pastille de sport devant
  const ligneEtiquette = etiquette ? (
    <View style={styles.ligneEtiquette}>
      {sport ? <View style={[styles.pastille, { backgroundColor: couleurSport(p, sport) }]} /> : null}
      <Text numberOfLines={1} style={[typo.micro, styles.etiquette, { color: p.texteDoux }]}>
        {etiquette}
      </Text>
    </View>
  ) : null;

  // Bandeau (taille m) : une rangée basse, texte à gauche, grand chiffre à droite
  if (taille === 'm' && !compact) {
    return (
      <View accessible accessibilityLabel={libelle || 'Objectif'} style={[styles.bandeau, cadre, remplir]}>
        <View style={styles.bandeauTexte}>
          {ligneEtiquette}
          {nom ? (
            <Text numberOfLines={1} style={[typo.titre3, styles.nom, { color: p.texte }]}>
              {nom}
            </Text>
          ) : null}
          {detail ? (
            <Text numberOfLines={2} style={[typo.petit, styles.detail, { color: p.texteDoux }]}>
              {detail}
            </Text>
          ) : null}
          {children}
        </View>
        {icone ? <View style={styles.iconeBandeau}>{icone}</View> : null}
        {valeur && !icone ? (
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.3} style={[styles.valeurBandeau, { color: p.texte }]}>
            {valeur}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View accessible accessibilityLabel={libelle || 'Objectif'} style={[styles.bloc, compact && styles.compact, cadre, remplir]}>
      <View style={styles.entete}>
        {ligneEtiquette}
        {nom ? (
          <Text numberOfLines={2} style={[taille === 'l' ? typo.titre2 : typo.titre3, styles.nom, { color: p.texte }]}>
            {nom}
          </Text>
        ) : null}
      </View>

      {valeur && !compact ? (
        // Le chiffre se réduit tout seul pour tenir sur une ligne (comme ajusterTexte.js sur le web),
        // jamais au-dessus de la taille max. Plafond de 1,3× si le texte du téléphone est agrandi.
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={TAILLE_MIN / max}
          maxFontSizeMultiplier={1.3}
          // letterSpacing fixe (ne suit pas la réduction du texte) : volontairement léger
          style={[styles.valeur, { fontSize: max, lineHeight: Math.round(max * 0.95), letterSpacing: -1, color: p.texte }]}
        >
          {valeur}
          {uniteValeur ? <Text style={{ fontFamily: police.texte500, fontSize: Math.round(max * 0.34), letterSpacing: 0 }}> {uniteValeur}</Text> : null}
        </Text>
      ) : null}

      <View style={styles.pied}>
        {detail ? (
          <Text numberOfLines={3} style={[typo.petit, styles.detail, { color: p.texteDoux }]}>
            {detail}
          </Text>
        ) : null}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  iconeBandeau: { alignSelf: 'center' }, // l'écart avec le texte vient du gap du bandeau
  bloc: {
    overflow: 'hidden',
    borderRadius: rayon.bloc,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 20,
    gap: espace.e3,
    justifyContent: 'space-between',
  },
  bandeau: { overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: rayon.bloc, paddingHorizontal: 22, paddingVertical: 18 },
  bandeauTexte: { flex: 1, minWidth: 0, gap: 4 },
  valeurBandeau: { fontFamily: police.titre800, fontSize: 44, lineHeight: 46, letterSpacing: -1, maxWidth: '40%' },
  compact: { justifyContent: 'flex-start', gap: 14, paddingVertical: 18 },
  ligneEtiquette: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  etiquette: { flexShrink: 1 },
  pastille: { width: 8, height: 8, borderRadius: 4 },
  entete: { gap: 6 },
  nom: { letterSpacing: 0 },
  valeur: { fontFamily: police.titre800 },
  pied: { gap: espace.e2 },
  detail: { fontFamily: police.texte500 },
});
