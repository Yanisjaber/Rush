import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { avancementPreparation } from '@/data/calendrier/competition';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le héros de la page 1 d'une compétition à venir (maquette 8 du 14 nov.) : un anneau qui se remplit à mesure que le jour J approche, le compte à rebours au centre.
// La préparation est comptée sur les 12 semaines avant la course.
const TAILLE = 190;
const EPAISSEUR = 10;

export function AnneauJourJ({ jours, couleur }: { jours: number; couleur: string }) {
  const p = usePalette();
  const r = (TAILLE - EPAISSEUR) / 2;
  const tour = 2 * Math.PI * r;
  const part = avancementPreparation(jours);
  const centre = jours === 0 ? 'Jour J' : `J−${jours}`;
  const pourcent = Math.round(part * 100);
  return (
    <View accessible accessibilityLabel={jours === 0 ? "C'est le jour de la compétition" : `Compétition dans ${jours} jours, préparation à ${pourcent} pour cent`} style={styles.boite}>
      <View style={{ width: TAILLE, height: TAILLE }}>
        <Svg width={TAILLE} height={TAILLE} viewBox={`0 0 ${TAILLE} ${TAILLE}`}>
          <Circle cx={TAILLE / 2} cy={TAILLE / 2} r={r} stroke={p.trait} strokeWidth={EPAISSEUR} fill="none" />
          <Circle cx={TAILLE / 2} cy={TAILLE / 2} r={r} stroke={couleur} strokeWidth={EPAISSEUR} strokeLinecap="round" fill="none" strokeDasharray={`${tour * part} ${tour}`} transform={`rotate(-90 ${TAILLE / 2} ${TAILLE / 2})`} />
        </Svg>
        <View style={styles.centre} pointerEvents="none">
          <Text style={[styles.jours, { color: p.texte }]}>{centre}</Text>
          <Text style={[typo.micro, { color: p.texteDoux, marginTop: 2 }]}>{`PRÉPARATION ${pourcent} %`}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boite: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  centre: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  jours: { fontFamily: police.titre800, fontSize: 40, letterSpacing: -1 },
});
