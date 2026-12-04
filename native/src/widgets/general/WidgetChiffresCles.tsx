import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CourbeLissee } from '@/components/graphes/CourbeLissee';
import { CadreWidget } from '@/components/widgets/CadreWidget';
import { elementsDuJour, infosDuJour, seancesDuJour } from '@/data/accueil/aujourdhui';
import { formatDateLongue, formatHeuresMinutes, formatJoursAvant, formatKm, joursAvant } from '@/data/outils/format';
import { scoreNuit } from '@/data/sante/score-sommeil';
import { jusquAuDernierIndice, lecture, serieEtatDeForme } from '@/data/sante/forme-sante';
import { triees } from '@/data/sante/sommeil';
import type { Contexte, WidgetProps } from '@/data/types';
import { useDonneesSommeil } from '@/hooks/useDonneesSommeil';
import { useMesuresSante } from '@/hooks/useMesuresSante';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les chiffres clés : la forme du jour, la dernière nuit et la charge des 7 derniers jours, d'un coup d'œil.
//  - XS : trois valeurs en une ligne ;  S : trois lignes (nom à gauche, valeur à droite) ;
//  - M : « Aujourd'hui » (date, forme, sommeil + score de la nuit, cap : J- de l'objectif, séance prévue) ;  L : + la courbe de forme sur 30 jours.
// La forme et la nuit sont celles de l'écran Santé (même calcul) ; la charge est la somme du TSS des 7 derniers jours de la courbe de charge.
const TIRET = '—';

function useChiffres(contexte: Contexte) {
  const { nuits } = useDonneesSommeil();
  const { mesures } = useMesuresSante();
  return useMemo(() => {
    const serie = jusquAuDernierIndice(serieEtatDeForme(nuits, contexte.metriques, mesures));
    const dernier = serie[serie.length - 1];
    const nuit = triees(nuits).find((n) => (n.total_sec ?? 0) > 0);
    const tss7 = contexte.metriques.slice(-7).reduce((somme, m) => somme + (Number(m.tss) || 0), 0);
    return {
      forme: dernier?.indice != null ? String(Math.round(dernier.indice)) : TIRET,
      formeMot: lecture(dernier)?.mot ?? 'Pas encore de données',
      courbe: serie.slice(-30).flatMap((pt) => (pt.indice != null ? [pt.indice] : [])),
      date: formatDateLongue(new Date().toISOString()),
      jour: (() => {
        const tous = elementsDuJour(seancesDuJour(contexte.planifiees, contexte.toutesSeances));
        const e = tous.find((x) => !x.fait) ?? tous[0];
        if (!e) return 'Repos';
        const infos = infosDuJour(e);
        return `${e.fait ? 'Faite : ' : ''}${e.nom ?? 'Séance'}${infos ? ` · ${infos}` : ''}`;
      })(),
      scoreNuit: nuit ? (scoreNuit(nuit)?.total ?? null) : null,
      // L'info qui parle le plus : le compte à rebours de l'objectif, sinon le temps depuis la dernière séance
      repere: (() => {
        const o = contexte.objectifs[0];
        if (o && joursAvant(o.date) >= 0) return { grand: formatJoursAvant(joursAvant(o.date)), texte: `${o.name}${o.km ? ` · ${formatKm(o.km, 2)} km` : ''}` };
        const d = contexte.dernieres[0];
        if (!d) return null;
        const jours = Math.max(0, -joursAvant(String(d.start_date_local)));
        return { grand: jours === 0 ? "Aujourd'hui" : `${jours} j`, texte: jours === 0 ? 'Dernière séance' : 'depuis ta dernière séance' };
      })(),
      sommeil: nuit ? formatHeuresMinutes(nuit.total_sec) : TIRET,
      charge: contexte.metriques.length ? String(Math.round(tss7)) : TIRET,
    };
  }, [nuits, mesures, contexte.metriques, contexte.planifiees, contexte.toutesSeances, contexte.objectifs, contexte.dernieres]);
}

export function WidgetChiffresCles({ contexte, taille = 'xs' }: WidgetProps) {
  const p = usePalette();
  const c = useChiffres(contexte);
  const lignes = [
    { cle: 'forme', nom: 'Forme', valeur: c.forme, note: c.formeMot },
    { cle: 'sommeil', nom: 'Sommeil', valeur: c.sommeil, note: 'Dernière nuit' },
    { cle: 'charge', nom: 'Charge 7 j', valeur: c.charge, note: 'TSS cumulé' },
  ];

  if (taille === 'xs') {
    return (
      <CadreWidget>
        <View style={styles.fine}>
          {lignes.map((l) => (
            <View key={l.cle} accessible accessibilityLabel={`${l.nom} ${l.valeur}`} style={styles.colonne}>
              <Text numberOfLines={1} style={[typo.micro, { color: p.texteDoux }]}>
                {l.nom}
              </Text>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.valeurFine, { color: p.texte }]}>
                {l.valeur}
              </Text>
            </View>
          ))}
        </View>
      </CadreWidget>
    );
  }

  if (taille === 's') {
    return (
      <CadreWidget titre="Chiffres clés">
        <View style={styles.pile}>
          {lignes.map((l) => (
            <View key={l.cle} accessible accessibilityLabel={`${l.nom} ${l.valeur}`} style={styles.ligne}>
              <Text numberOfLines={1} style={[typo.petit, styles.nomLigne, { color: p.texteDoux }]}>
                {l.nom}
              </Text>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.valeurLigne, { color: p.texte }]}>
                {l.valeur}
              </Text>
            </View>
          ))}
        </View>
      </CadreWidget>
    );
  }

  return (
    <CadreWidget titre="Aujourd'hui">
      <Text style={[typo.petit, { color: p.texteDoux }]}>{c.date}</Text>
      <View style={styles.haut}>
        <View accessible accessibilityLabel={`Forme ${c.forme}, ${c.formeMot}`} style={styles.bloc}>
          <Text style={[typo.micro, { color: p.texteDoux }]}>Forme</Text>
          <Text style={[styles.grand, { color: p.texte }]}>{c.forme}</Text>
          <Text numberOfLines={1} style={[typo.petit, { color: p.texteDoux }]}>{c.formeMot}</Text>
        </View>
        {c.sommeil !== TIRET ? (
          <View accessible accessibilityLabel={`Sommeil ${c.sommeil}${c.scoreNuit != null ? `, score ${c.scoreNuit} sur 100` : ''}`} style={styles.bloc}>
            <Text style={[typo.micro, { color: p.texteDoux }]}>Sommeil</Text>
            <Text style={[styles.grand, { color: p.texte }]}>{c.sommeil}</Text>
            <Text numberOfLines={1} style={[typo.petit, { color: p.texteDoux }]}>{c.scoreNuit != null ? `score ${c.scoreNuit}/100` : 'dernière nuit'}</Text>
          </View>
        ) : null}
        {c.repere ? (
          <View accessible accessibilityLabel={`${c.repere.grand}, ${c.repere.texte}`} style={styles.bloc}>
            <Text style={[typo.micro, { color: p.texteDoux }]}>Cap</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.grand, { color: p.texte }]}>{c.repere.grand}</Text>
            <Text numberOfLines={1} style={[typo.petit, { color: p.texteDoux }]}>{c.repere.texte}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[typo.corpsFort, styles.jour, { color: p.texte }]}>{c.jour}</Text>
      {taille === 'l' && c.courbe.length >= 2 ? (
        <View style={styles.courbe}>
          <CourbeLissee valeurs={c.courbe} couleur={p.texte} largeur={320} hauteur={96} min={0} max={100} etiquette="Ton état de forme sur les 30 derniers jours" />
          <Text style={[typo.petit, { color: p.texteDoux }]}>État de forme, 30 derniers jours</Text>
        </View>
      ) : null}
    </CadreWidget>
  );
}

const styles = StyleSheet.create({
  fine: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  colonne: { flex: 1, alignItems: 'center' },
  valeurFine: { fontFamily: police.titre800, fontSize: 20, lineHeight: 24, fontVariant: ['tabular-nums'] },
  pile: { flex: 1, justifyContent: 'space-between' },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  nomLigne: { flexShrink: 1 },
  valeurLigne: { fontFamily: police.titre800, fontSize: 22, lineHeight: 26, fontVariant: ['tabular-nums'], maxWidth: '60%' },
  courbe: { marginTop: 12, gap: 4 },
  haut: { flexDirection: 'row', gap: 12, marginTop: 12 },
  bloc: { flex: 1 },
  grand: { fontFamily: police.titre800, fontSize: 28, lineHeight: 32, fontVariant: ['tabular-nums'] },
  jour: { marginTop: 12 },
});
