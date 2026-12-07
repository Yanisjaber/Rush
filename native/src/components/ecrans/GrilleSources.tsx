import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { COULEUR_LOGO, LOGOS, TAILLE_LOGO } from '@/data/connexions/logos';
import { SANS_FILTRE, sourcesParFamille, type EtatSource, type FiltresSources, type Source } from '@/data/connexions/sources';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La grille des sources de l'écran Connexions : une tuile par marque (pastille à initiales, nom, état), trois par ligne. Toucher une tuile ouvre sa feuille de détail.
// Même tuile pour toutes les marques (aucune exception) : pastille (logo en une seule couleur si on en a un, qui prend la couleur de la marque quand la source est connectée ; sinon initiales), badge d'état sur son coin, nom, mot d'état. L'état se lit toujours avec une icône ET un mot (jamais la couleur seule). On ne copie pas les logos des marques ; Strava garde son logo dans sa propre carte (CarteStrava).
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

/** Le petit badge d'état posé sur le coin de la pastille : coche (connecté), flèche (à connecter), flèche en diagonale (via Strava), horloge (bientôt). Le mot reste écrit dessous : l'état ne se lit jamais par l'icône seule. */
function BadgeEtat({ etat, source }: { etat: EtatSource; source: Source }) {
  const p = usePalette();
  const connecte = etat === 'connecte';
  const couleur = connecte ? p.fond : etat === 'disponible' ? p.texte : p.texteMuet;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.badge, { backgroundColor: connecte ? p.ok : p.surface, borderColor: connecte ? p.ok : p.trait }]}
    >
      {etat === 'bientot' && source.viaStrava ? (
        <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={couleur} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M7 17L17 7M9 7h8v8" />
        </Svg>
      ) : (
        <IconeEtat etat={etat} couleur={couleur} taille={12} />
      )}
    </View>
  );
}

/** Le bandeau en tête de la feuille d'une source : la couleur de la marque avec son logo en blanc ; gris avec le logo (ou l'initiale) en texte quand on n'a pas de couleur lisible. Le même pour toutes les marques. */
export function BandeauSource({ source }: { source: Source }) {
  const p = usePalette();
  const couleur = COULEUR_LOGO[source.id];
  const logo = LOGOS[source.id];
  const encre = couleur ? '#ffffff' : p.texte;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Logo ${source.nom}`} style={[styles.bandeau, { backgroundColor: couleur ?? p.surface2 }]}>
      {logo ? (
        <Svg width={Math.round(64 * (TAILLE_LOGO[source.id] ?? 0.58) / 0.58)} height={Math.round(64 * (TAILLE_LOGO[source.id] ?? 0.58) / 0.58)} viewBox="0 0 24 24">
          <Path d={logo} fill={encre} />
        </Svg>
      ) : (
        <Text allowFontScaling={false} style={{ fontFamily: police.titre700, fontSize: 48, color: encre }}>
          {source.initiale}
        </Text>
      )}
    </View>
  );
}

/** La pastille à initiales d'une source. */
export function PastilleSource({ source, taille = 44, connecte = false }: { source: Source; taille?: number; connecte?: boolean }) {
  const p = usePalette();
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
        backgroundColor: p.surface2,
        borderWidth: 1,
        borderColor: p.trait,
      }}
    >
      {logo ? (
        <Svg width={Math.round(taille * (TAILLE_LOGO[source.id] ?? 0.58))} height={Math.round(taille * (TAILLE_LOGO[source.id] ?? 0.58))} viewBox="0 0 24 24">
          <Path d={logo} fill={connecte ? COULEUR_LOGO[source.id] ?? p.texte : p.texte} />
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
                  <View>
                    <PastilleSource source={source} taille={50} connecte={etat === 'connecte'} />
                    <BadgeEtat etat={etat} source={source} />
                  </View>
                  <Text numberOfLines={2} style={[typo.corpsFort, styles.nom, { color: p.texte }]}>
                    {source.nom}
                  </Text>
                  <Text style={[styles.motEtat, { color: couleurEtat }]}>{motEtat(etat, source)}</Text>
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
  tuile: { minHeight: 116, borderRadius: rayon.carte, borderWidth: 1, alignItems: 'center', paddingTop: 14, paddingBottom: 10, paddingHorizontal: 4, gap: 8 },
  nom: { textAlign: 'center', fontSize: 15, lineHeight: 20 },
  bandeau: { height: 120, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: -7, bottom: -7, width: 22, height: 22, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  motEtat: { fontFamily: police.texte600, fontSize: 13, lineHeight: 16 },
});
