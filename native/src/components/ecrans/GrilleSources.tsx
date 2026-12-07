import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { COULEUR_LOGO, LOGOS, TAILLE_LOGO } from '@/data/connexions/logos';
import { SANS_FILTRE, sourcesParFamille, type EtatSource, type FiltresSources, type Source } from '@/data/connexions/sources';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La grille des sources de l'écran Connexions : une tuile par marque (pastille à initiales, nom, état), trois par ligne. Toucher une tuile ouvre sa feuille de détail.
// L'état se lit toujours avec une icône ET un mot (jamais la couleur seule). On ne copie pas les logos des marques : Strava garde son orange (charte Strava, voir CarteStrava).
export const ORANGE_STRAVA = '#fc4c02';
const ESPACE_TUILES = 8;

export function IconeEtat({ etat, couleur, taille = 14 }: { etat: EtatSource; couleur: string; taille?: number }) {
  return etat === 'connecte' ? (
    <Svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke={couleur} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M5 12l5 5 9-10" />
    </Svg>
  ) : etat === 'disponible' ? (
    <Svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke={couleur} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 6l6 6-6 6" />
    </Svg>
  ) : (
    <Svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke={couleur} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 2" />
    </Svg>
  );
}

export function motEtat(e: EtatSource, source?: Source): string {
  if (e === 'bientot' && source?.viaStrava) return 'Via Strava';
  return e === 'connecte' ? 'Connecté' : e === 'disponible' ? 'Connecter' : 'Bientôt';
}

/** La pastille à initiales d'une source. */
export function PastilleSource({ source, taille = 44 }: { source: Source; taille?: number }) {
  const p = usePalette();
  const strava = source.id === 'strava';
  const logo = LOGOS[source.id];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: taille,
        height: taille,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: strava ? ORANGE_STRAVA : p.surface2,
        borderWidth: 1,
        borderColor: strava ? ORANGE_STRAVA : p.trait,
      }}
    >
      {logo ? (
        <Svg width={Math.round(taille * (TAILLE_LOGO[source.id] ?? 0.58))} height={Math.round(taille * (TAILLE_LOGO[source.id] ?? 0.58))} viewBox="0 0 24 24">
          <Path d={logo} fill={strava ? '#ffffff' : COULEUR_LOGO[source.id] ?? p.texte} />
        </Svg>
      ) : (
        <Text allowFontScaling={false} style={{ fontFamily: police.titre700, fontSize: Math.round(taille * 0.4), color: p.texte }}>
          {source.initiale}
        </Text>
      )}
    </View>
  );
}

interface Props {
  /** Les identifiants des sources connectées. */
  connectees: ReadonlySet<string>;
  /** Ce qui est tapé dans la barre de recherche (vide = toutes les sources). */
  recherche?: string;
  /** Les filtres du bouton à côté de la recherche. */
  filtres?: FiltresSources;
  onChoisir: (s: Source) => void;
}

export function GrilleSources({ connectees, recherche = '', filtres = SANS_FILTRE, onChoisir }: Props) {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const largeur = Math.floor((width - 2 * espace.e4 - 2 * ESPACE_TUILES) / 3);
  const familles = sourcesParFamille(connectees, recherche, filtres);
  if (familles.length === 0) return <Text style={[typo.corps, { color: p.texteDoux }]}>{recherche.trim() ? `Aucune source ne correspond à « ${recherche.trim()} ».` : 'Aucune source ne correspond à ces filtres.'}</Text>;
  return (
    <View style={styles.sections}>
      {familles.map((f) => (
        <View key={f.nom} style={styles.section}>
          <Text accessibilityRole="header" style={[typo.micro, styles.titreSection, { color: p.texteDoux }]}>
            {f.nom}
          </Text>
          <View style={styles.grille}>
            {f.items.map(({ source, etat }) => {
              const couleurEtat = etat === 'connecte' ? p.ok : etat === 'disponible' ? p.texte : p.texteMuet;
              return (
                <Pressable
                  key={source.id}
                  onPress={() => onChoisir(source)}
                  accessibilityRole="button"
                  accessibilityLabel={`${source.nom} : ${etat === 'connecte' ? 'connecté' : etat === 'disponible' ? 'disponible' : 'bientôt'}`}
                  accessibilityHint="Ouvre le détail"
                  style={[styles.tuile, { width: largeur, backgroundColor: fondCarte(p), borderColor: etat === 'connecte' ? p.ok : p.trait }]}
                >
                  <PastilleSource source={source} />
                  <Text numberOfLines={2} style={[typo.corpsFort, styles.nom, { color: p.texte }]}>
                    {source.nom}
                  </Text>
                  <View style={styles.etat}>
                    {etat === 'disponible' ? null : <IconeEtat etat={etat} couleur={couleurEtat} />}
                    <Text style={[styles.motEtat, { color: couleurEtat }]}>{motEtat(etat, source)}</Text>
                    {etat === 'disponible' ? <IconeEtat etat={etat} couleur={couleurEtat} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sections: { gap: espace.e5 },
  section: { gap: espace.e2 },
  titreSection: { paddingLeft: espace.e1 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACE_TUILES },
  tuile: { minHeight: 116, borderRadius: rayon.carte, borderWidth: 1, alignItems: 'center', paddingTop: 14, paddingBottom: 10, paddingHorizontal: 4, gap: 6 },
  nom: { textAlign: 'center', fontSize: 15, lineHeight: 20 },
  etat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  motEtat: { fontFamily: police.texte600, fontSize: 13, lineHeight: 16 },
});
