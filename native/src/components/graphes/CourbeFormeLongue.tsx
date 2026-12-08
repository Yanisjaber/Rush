import { Fragment, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Svg, { Circle, Line, Path, Text as TexteSvg } from 'react-native-svg';
import { picCondition, type PointCondition } from '@/data/bilan/forme-longue';
import { dateCourte } from '@/data/bilan/records-texte';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La courbe de forme : la condition (CTL, ta charge d'entraînement lissée sur environ 6 semaines) semaine après semaine, avec ton pic marqué.
// Même principe que le niveau : on voit les 3 dernières années, un glissement vers la droite remonte dans le temps, un trait vertical marque chaque début d'année, l'axe reste fixe.
// Toucher la courbe lit la condition de la semaine touchée.
interface Props {
  semaines: PointCondition[];
  /** L'index (dans `semaines`) de la semaine touchée, ou null. */
  selection: number | null;
  onSelection: (index: number | null) => void;
  /** La couleur de la courbe : celle du sport quand le filtre en choisit un, sinon la couleur du texte. */
  couleur?: string;
  /** Combien de semaines tiennent dans la largeur (156, trois ans, par défaut ; pour une seule année, ses semaines : la courbe remplit alors le cadre). */
  visibles?: number;
  /** Le titre de la dernière semaine (« Aujourd'hui » par défaut ; « Fin de l'année » pour une année passée). */
  titreDernier?: string;
  /** Une seule année : l'axe écrit les mois (au lieu de l'année) sous la courbe. */
  parMois?: boolean;
  /** L'année affichée (avec `parMois`) : l'axe va du 1er janvier au 31 décembre, chaque mois a sa vraie largeur. */
  annee?: number;
}

const HAUTEUR = 170;
const G = 30;
const MARGE = 12;
const H = 12;
const B = 24;
const SEMAINES_VISIBLES = 52 * 3; // 3 ans visibles, les années d'avant sont derrière (on fait glisser)
const LARGEUR_DEFAUT = 320;
// Trois lettres, sans point : chaque mois dispose d'environ 25 pt
const NOMS_MOIS = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'];

export function CourbeFormeLongue({ semaines, selection, onSelection, couleur, visibles = SEMAINES_VISIBLES, titreDernier = "Aujourd'hui", parMois = false, annee = new Date().getFullYear() }: Props) {
  const p = usePalette();
  const trait = couleur ?? p.texte;
  const defilement = useRef<ScrollViewInstance>(null);
  const [largeur, setLargeur] = useState(LARGEUR_DEFAUT);
  const n = semaines.length;
  const visible = Math.max(80, largeur - G);
  const pas = (visible - 2 * MARGE) / (visibles - 1);
  // Une année : l'axe est le calendrier (1er janvier → 31 décembre), la position d'une semaine vient de sa date ; sinon, les semaines sont régulières
  const jan1 = Date.UTC(annee, 0, 1);
  const joursAnnee = (Date.UTC(annee + 1, 0, 1) - jan1) / 86400000;
  const largeurAnnee = visible - 2 * MARGE;
  const xDate = (ms: number): number => MARGE + Math.max(0, Math.min(1, (ms - jan1) / 86400000 / joursAnnee)) * largeurAnnee;
  const dateMs = (iso: string): number => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
  const x = (i: number): number => (parMois && semaines[i] ? xDate(dateMs(semaines[i].lundi)) : MARGE + i * pas);
  const contenu = parMois ? visible : Math.max(visible, 2 * MARGE + Math.max(0, n - 1) * pas);
  // La semaine la plus proche d'un point touché
  const indexDeX = (px: number): number => {
    if (!parMois) return Math.max(0, Math.min(n - 1, Math.round((px - MARGE) / pas)));
    let meilleur = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - px) < Math.abs(x(meilleur) - px)) meilleur = i;
    return meilleur;
  };
  const pic = picCondition(semaines);
  const indexPic = pic ? semaines.findIndex((s) => s.lundi === pic.lundi) : -1;
  // L'échelle : de 0 au plus haut (arrondi à la dizaine au-dessus), le même pour tout l'historique
  const maxi = Math.max(10, Math.ceil((pic?.ctl ?? 10) / 10) * 10);
  const y = (v: number): number => H + ((maxi - v) / maxi) * (HAUTEUR - H - B);
  // Un trait vertical à chaque 1er janvier (la semaine qui contient le 1er janvier ou la première de l'année)
  const debutsAnnee: { an: string; i: number }[] = [];
  let anneePrecedente = '';
  semaines.forEach((s, i) => {
    const an = s.lundi.slice(0, 4);
    if (an !== anneePrecedente) {
      debutsAnnee.push({ an, i });
      anneePrecedente = an;
    }
  });
  // Une seule année : un repère au 1er de chaque mois, à sa vraie date (les mois ont donc leur vraie largeur)
  const debutsMois: { nom: string; px: number }[] = parMois ? NOMS_MOIS.map((nom, m) => ({ nom, px: xDate(Date.UTC(annee, m, 1)) })) : [];
  const d = semaines.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s.ctl).toFixed(1)}`).join(' ');
  const surface = n > 1 ? `${d} L${x(n - 1).toFixed(1)} ${y(0).toFixed(1)} L${x(0).toFixed(1)} ${y(0).toFixed(1)} Z` : '';
  const choisie = selection != null ? semaines[selection] : null;
  const dernier = semaines[n - 1];
  const etiquette = `Courbe de forme, de ${dateCourte(semaines[0]?.lundi ?? '')} à ${dateCourte(dernier?.lundi ?? '')}. ${pic ? `Pic de forme ${pic.ctl}, semaine du ${dateCourte(pic.lundi)}.` : ''}`;

  return (
    <View style={{ gap: espace.e3 }}>
      <View onLayout={(e) => setLargeur(e.nativeEvent.layout.width)} style={styles.zone}>
        <Svg width={G} height={HAUTEUR} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {[0, maxi / 2, maxi].map((v) => (
            <TexteSvg key={v} x={G - 6} y={y(v) + 4} fontSize={11} fontFamily={v === maxi ? police.texte600 : police.texte400} fill={v === maxi ? p.texte : p.texteMuet} textAnchor="end">
              {Math.round(v)}
            </TexteSvg>
          ))}
        </Svg>
        <ScrollView
          ref={defilement}
          horizontal
          scrollEnabled={!parMois} // une année tient en entier dans la largeur : rien à faire défiler
          showsHorizontalScrollIndicator={false}
          style={{ flex: 1 }}
          onContentSizeChange={() => defilement.current?.scrollToEnd({ animated: false })}
          accessibilityHint={parMois ? undefined : "Fais glisser vers la droite pour voir les années précédentes"}
        >
          {/* Un appui sur la courbe lit la semaine touchée ; le glissement du doigt fait défiler */}
          <Pressable
            accessibilityRole="image"
            accessibilityLabel={etiquette}
            onPress={(e) => {
              if (n === 0) return;
              const i = indexDeX(e.nativeEvent.locationX);
              onSelection(selection === i ? null : i);
            }}
          >
            <Svg width={contenu} height={HAUTEUR}>
              {[0, maxi / 2, maxi].map((v) => (
                <Line key={v} x1={0} x2={contenu} y1={y(v)} y2={y(v)} stroke={v === maxi ? p.texteDoux : p.trait} strokeWidth={v === maxi ? 1.2 : 1} strokeDasharray={v === maxi ? '4 4' : undefined} />
              ))}
              {debutsMois.map(({ nom, px }) => (
                <Fragment key={nom}>
                  <Line x1={px} x2={px} y1={H} y2={HAUTEUR - B} stroke={p.trait} strokeWidth={1} />
                  <TexteSvg x={px + 2} y={HAUTEUR - 6} fontSize={10} fontFamily={police.texte500} fill={p.texteDoux} textAnchor="start">
                    {nom}
                  </TexteSvg>
                </Fragment>
              ))}
              {(parMois ? [] : debutsAnnee).map(({ an, i }) => (
                <Fragment key={an}>
                  <Line x1={x(i)} x2={x(i)} y1={H} y2={HAUTEUR - B} stroke={p.trait} strokeWidth={1} />
                  <TexteSvg x={x(i) + 4} y={HAUTEUR - 6} fontSize={11} fontFamily={police.texte500} fill={p.texteDoux} textAnchor="start">
                    {an}
                  </TexteSvg>
                </Fragment>
              ))}
              {n > 1 ? <Path d={surface} fill={trait} opacity={0.1} /> : null}
              {n > 1 ? <Path d={d} fill="none" stroke={trait} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" /> : null}
              {/* Ton pic : un rond creux sur la courbe */}
              {pic && indexPic >= 0 ? <Circle cx={x(indexPic)} cy={y(pic.ctl)} r={5.5} fill={p.fond} stroke={trait} strokeWidth={2.4} /> : null}
              {choisie ? (
                <>
                  <Line x1={x(selection as number)} x2={x(selection as number)} y1={H} y2={HAUTEUR - B} stroke={p.texteMuet} strokeWidth={1} strokeDasharray="3 3" />
                  <Circle cx={x(selection as number)} cy={y(choisie.ctl)} r={4.5} fill={trait} stroke={p.fond} strokeWidth={1.5} />
                </>
              ) : null}
            </Svg>
          </Pressable>
        </ScrollView>
      </View>

      {/* La lecture : la semaine touchée, sinon ton pic et ta forme d'aujourd'hui */}
      <View style={{ gap: espace.e1 }}>
        {choisie ? (
          <View style={styles.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.micro, { color: p.texteMuet }]}>SEMAINE DU {dateCourte(choisie.lundi).toUpperCase()}</Text>
            </View>
            <Text style={[styles.valeur, { color: p.texte }]}>{choisie.ctl}</Text>
          </View>
        ) : (
          <>
            {pic ? (
              <View style={styles.ligne}>
                <View style={{ flex: 1 }}>
                  <Text style={[typo.corpsFort, { color: p.texte }]}>Ton pic de forme</Text>
                  <Text style={[typo.petit, { color: p.texteMuet }]}>Semaine du {dateCourte(pic.lundi)}</Text>
                </View>
                <Text style={[styles.valeur, { color: p.texte }]}>{pic.ctl}</Text>
              </View>
            ) : null}
            {dernier ? (
              <View style={styles.ligne}>
                <View style={{ flex: 1 }}>
                  <Text style={[typo.corpsFort, { color: p.texte }]}>{titreDernier}</Text>
                  <Text style={[typo.petit, { color: p.texteMuet }]}>Semaine du {dateCourte(dernier.lundi)}</Text>
                </View>
                <Text style={[styles.valeur, { color: p.texteDoux }]}>{dernier.ctl}</Text>
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: { flexDirection: 'row' },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  valeur: { fontFamily: police.titre800, fontSize: 28, lineHeight: 32, fontVariant: ['tabular-nums'], minWidth: 48, textAlign: 'right' },
});
