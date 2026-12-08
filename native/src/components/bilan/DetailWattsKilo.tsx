import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path, Polygon, Text as TexteSvg } from 'react-native-svg';
import { Bloc } from '@/components/feuilles/Bloc';
import { useWattsKilo } from '@/hooks/useWattsKilo';
import type { PointWkg } from '@/data/bilan/watts-kilo';
import { formatNum } from '@/data/outils/format';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La page dédiée au suivi des watts par kilo (maquette 5 du 8 déc. 2026) : un tableau année par année (FTP, poids, W/kg, écart avec l'année d'avant), puis la courbe mensuelle.
// La FTP est estimée d'après tes sorties (95 % de ton meilleur 20 minutes sur 90 jours) et le poids est celui de l'époque : pas de pesée à moins de 60 jours, pas de chiffre.
const LARGEUR = 330;
const HAUTEUR = 112;
const GAUCHE = 30;
const DROITE = 10;
const HAUT = 8;
const BAS = 22;
const nombre = (v: number, d = 2): string => formatNum(v, d);

/** La courbe mensuelle des W/kg : l'aire et la ligne, les années sous l'axe, trois repères de valeur. */
function CourbeMensuelle({ suivi, couleur }: { suivi: PointWkg[]; couleur: string }) {
  const p = usePalette();
  if (suivi.length < 2) return null;
  const valeurs = suivi.map((s) => s.wkg);
  const pas = 0.5;
  const min = Math.floor(Math.min(...valeurs) / pas) * pas;
  const max = Math.max(min + pas, Math.ceil(Math.max(...valeurs) / pas) * pas);
  const t0 = Date.parse(suivi[0].iso);
  const t1 = Date.parse(suivi[suivi.length - 1].iso);
  const x = (iso: string) => GAUCHE + (t1 === t0 ? 0 : ((Date.parse(iso) - t0) / (t1 - t0)) * (LARGEUR - GAUCHE - DROITE));
  const y = (v: number) => HAUTEUR - BAS - ((v - min) / (max - min)) * (HAUTEUR - BAS - HAUT);
  const ligne = suivi.map((s, i) => `${i ? 'L' : 'M'}${x(s.iso).toFixed(1)} ${y(s.wkg).toFixed(1)}`).join(' ');
  const aire = `${x(suivi[0].iso).toFixed(1)},${y(min)} ${suivi.map((s) => `${x(s.iso).toFixed(1)},${y(s.wkg).toFixed(1)}`).join(' ')} ${x(suivi[suivi.length - 1].iso).toFixed(1)},${y(min)}`;
  const reperes: number[] = [];
  for (let v = min; v <= max + 1e-9; v += pas) reperes.push(v);
  // Les années écrites sous l'axe : le 1er janvier de chaque année couverte, s'il y a de la place (au plus 5 repères)
  const anneeDebut = +suivi[0].iso.slice(0, 4);
  const anneeFin = +suivi[suivi.length - 1].iso.slice(0, 4);
  const saut = Math.max(1, Math.ceil((anneeFin - anneeDebut + 1) / 5));
  const annees: number[] = [];
  for (let a = anneeDebut + 1; a <= anneeFin; a += saut) annees.push(a);
  return (
    <Svg width="100%" viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} style={{ aspectRatio: LARGEUR / HAUTEUR }} accessible accessibilityRole="image" accessibilityLabel={`Courbe mensuelle de tes watts par kilo, de ${nombre(valeurs[0])} à ${nombre(valeurs[valeurs.length - 1])}.`}>
      {reperes.map((v) => (
        <Line key={v} x1={GAUCHE - 4} x2={LARGEUR - DROITE} y1={y(v)} y2={y(v)} stroke={p.trait} strokeWidth={1} />
      ))}
      {reperes.map((v) => (
        <TexteSvg key={`v${v}`} x={GAUCHE - 8} y={y(v) + 3} fontSize={9.5} fontFamily={police.texte400} fill={p.texteMuet} textAnchor="end">
          {nombre(v, 1)}
        </TexteSvg>
      ))}
      {annees.map((a) => (
        <TexteSvg key={a} x={Math.min(LARGEUR - DROITE - 10, x(`${a}-01-01`))} y={HAUTEUR - 6} fontSize={10} fontFamily={police.texte400} fill={p.texteDoux} textAnchor="middle">
          {a}
        </TexteSvg>
      ))}
      <Polygon points={aire} fill={couleur} fillOpacity={0.14} />
      <Path d={ligne} fill="none" stroke={couleur} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
    </Svg>
  );
}

export function DetailWattsKilo({ couleur }: { couleur: string }) {
  const p = usePalette();
  const { annees, suivi, pesees, chargement, erreur } = useWattsKilo(true);
  if (chargement && !annees.length) {
    return (
      <View accessible accessibilityLabel="Chargement de tes watts par kilo" style={{ paddingVertical: 40, alignItems: 'center' }}>
        <ActivityIndicator color={p.texteDoux} />
      </View>
    );
  }
  if (erreur && !annees.length) return <Text style={[typo.corps, { color: p.texteDoux }]}>{erreur}</Text>;
  if (!annees.length) {
    // Des sorties avec puissance mais pas de poids à leur époque : on le dit, plutôt que de se taire
    return (
      <Bloc>
        <Text style={[typo.corps, { color: p.texteDoux }]}>
          {pesees.length
            ? 'Pas encore de W/kg : il faut une pesée à moins de deux mois d’un effort de 20 minutes.'
            : 'Pas encore de W/kg : ajoute ton poids dans Santé, ou importe Apple Santé dans Réglages › Connexions.'}
        </Text>
      </Bloc>
    );
  }
  const largeurs = [48, 0, 0, 0, 54]; // 0 = la colonne prend la place qui reste
  const style = (i: number) => (largeurs[i] ? { width: largeurs[i] } : { flex: 1 });
  return (
    <Bloc>
      <View accessibilityRole="summary" style={styles.entete}>
        {['Année', 'FTP', 'Poids', 'W/kg', 'Évol.'].map((t, i) => (
          <Text key={t} style={[typo.micro, style(i), { color: p.texteMuet, textAlign: i === 4 ? 'right' : 'left' }]}>
            {t}
          </Text>
        ))}
      </View>
      {annees.map((l) => {
        const hausse = l.ecart != null && l.ecart >= 0;
        return (
          <View
            key={l.annee}
            accessible
            accessibilityLabel={`${l.annee} : FTP ${l.ftp} watts, ${nombre(l.poids, 1)} kilos, ${nombre(l.wkg)} watts par kilo${l.ecart != null ? `, ${hausse ? 'plus' : 'moins'} ${nombre(Math.abs(l.ecart))} sur l'année d'avant` : ''}`}
            style={[styles.ligne, { borderTopColor: p.trait }]}
          >
            <Text style={[typo.corps, style(0), { color: p.texteDoux }]}>{l.annee}</Text>
            <Text style={[typo.corps, style(1), { color: p.texte }]}>{l.ftp} W</Text>
            <Text style={[typo.corps, style(2), { color: p.texte }]}>{nombre(l.poids, 1)} kg</Text>
            <Text style={[style(3), { fontFamily: police.titre700, fontSize: 16, color: couleur }]}>{nombre(l.wkg)}</Text>
            <Text style={[typo.petit, style(4), { textAlign: 'right', color: l.ecart == null ? p.texteMuet : hausse ? p.texte : p.texteDoux }]}>
              {l.ecart == null ? '·' : `${hausse ? '+' : '−'}${nombre(Math.abs(l.ecart))}`}
            </Text>
          </View>
        );
      })}
      <Text style={[typo.petit, styles.note, { color: p.texteMuet }]}>Valeur de fin d’année (la plus récente pour cette année). FTP estimée : 95 % de ton meilleur 20 minutes sur 90 jours. Poids : la pesée la plus proche.</Text>
      <Text accessibilityRole="header" style={[typo.titre3, styles.sous, { color: p.texte }]}>
        Évolution mensuelle
      </Text>
      <CourbeMensuelle suivi={suivi} couleur={couleur} />
    </Bloc>
  );
}

const styles = StyleSheet.create({
  entete: { flexDirection: 'row', gap: 6, paddingBottom: 6 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 11, borderTopWidth: StyleSheet.hairlineWidth },
  note: { marginTop: 8 },
  sous: { marginTop: 16, marginBottom: 6 },
});
