import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { GROUPES_SPORTS } from '@/data/sports/sports-choisis';
import { cibleTactile, espace, fondCarte, rayon } from '@/theme/couleurs';
import { couleurSport, SPORTS, type CleSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les sports à cocher : une liste d'interrupteurs dans une seule carte, comme les réglages d'iOS.
// La pastille et l'interrupteur allumé prennent la couleur du sport. Un sport par ligne, dans l'ordre de GROUPES_SPORTS.
interface Props {
  choisis: string[];
  onBasculer: (cle: string) => void;
  desactive?: boolean;
  /** Un sport qu'on ne peut pas décocher (le dernier qui reste) : son interrupteur est grisé, sans message */
  verrouille?: string | null;
}

// Ce que contient chaque choix (les anciens sports comme Hyrox ou le ski sont rangés dans « Autres »)
const LIGNES: Record<string, { titre: string; detail: string }> = {
  course: { titre: 'Course', detail: 'Course à pied' },
  velo: { titre: 'Vélo', detail: 'Cyclisme' },
  natation: { titre: 'Natation', detail: 'Piscine et eau libre' },
  muscu: { titre: 'Muscu', detail: 'Musculation' },
  autre: { titre: 'Autres', detail: 'Hyrox, ski, rando, combat…' },
};

export function SelecteurSports({ choisis, onBasculer, desactive = false, verrouille = null }: Props) {
  const p = usePalette();
  const cles = GROUPES_SPORTS.flatMap((g) => g.sports);
  return (
    <View style={[styles.carte, { backgroundColor: fondCarte(p) }]}>
      {cles.map((cle, i) => {
        const actif = choisis.includes(cle);
        const couleur = couleurSport(p, cle);
        const fige = verrouille === cle;
        const ligne = LIGNES[cle] ?? { titre: SPORTS[cle as CleSport]?.nom ?? cle, detail: '' };
        return (
          <Pressable
            key={cle}
            disabled={desactive || fige}
            onPress={() => onBasculer(cle)}
            accessibilityRole="switch"
            accessibilityState={{ checked: actif, disabled: desactive || fige }}
            accessibilityLabel={`${ligne.titre}. ${ligne.detail}${fige ? '. Dernier sport : il en faut au moins un.' : ''}`}
            style={[styles.ligne, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.traitFort }, (desactive || fige) && { opacity: 0.6 }]}
          >
            <View style={[styles.pastille, { backgroundColor: couleur }]} />
            <View style={{ flex: 1 }}>
              <Text style={[typo.corpsFort, { color: p.texte }]}>{ligne.titre}</Text>
              {ligne.detail ? <Text style={[typo.petit, { color: p.texteDoux }]}>{ligne.detail}</Text> : null}
            </View>
            {/* L'interrupteur n'est qu'un dessin : c'est la ligne entière qui réagit au toucher */}
            <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Switch value={actif} trackColor={{ true: couleur, false: p.trait }} ios_backgroundColor={p.trait} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.bloc, paddingHorizontal: espace.e4 },
  ligne: { minHeight: cibleTactile + 20, flexDirection: 'row', alignItems: 'center', gap: espace.e3 },
  pastille: { width: 12, height: 12, borderRadius: 6 },
});
