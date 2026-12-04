import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CourbeLissee } from '@/components/graphes/CourbeLissee';
import { StatCle } from '@/components/ui/StatCle';
import { CadreWidget } from '@/components/widgets/CadreWidget';
import { elementsDuJour, infosDuJour, seancesDuJour } from '@/data/accueil/aujourdhui';
import { formatHeuresMinutes } from '@/data/outils/format';
import { jusquAuDernierIndice, lecture, serieEtatDeForme } from '@/data/sante/forme-sante';
import { triees } from '@/data/sante/sommeil';
import type { Contexte, WidgetProps } from '@/data/types';
import { useDonneesSommeil } from '@/hooks/useDonneesSommeil';
import { useMesuresSante } from '@/hooks/useMesuresSante';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les chiffres clés : la forme du jour, la dernière nuit et la charge des 7 derniers jours, d'un coup d'œil.
//  - XS : trois valeurs en une ligne ;  S : trois lignes (nom à gauche, valeur à droite) ;
//  - M : trois chiffres avec leur note ;  L : + la courbe de l'état de forme sur 30 jours.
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
      verdict: lecture(dernier)?.libelle ?? 'Ta journée',
      phrase: lecture(dernier)?.phrase ?? "Pas encore assez de données pour lire ta forme.",
      jour: (() => {
        const restantes = elementsDuJour(seancesDuJour(contexte.planifiees, contexte.toutesSeances)).filter((e) => !e.fait);
        const e = restantes[0];
        return e ? `Aujourd'hui : ${e.nom ?? 'séance prévue'}${infosDuJour(e) ? ` · ${infosDuJour(e)}` : ''}` : "Aujourd'hui : rien à faire";
      })(),
      courbe: serie.slice(-30).flatMap((pt) => (pt.indice != null ? [pt.indice] : [])),
      sommeil: nuit ? formatHeuresMinutes(nuit.total_sec) : TIRET,
      charge: contexte.metriques.length ? String(Math.round(tss7)) : TIRET,
    };
  }, [nuits, mesures, contexte.metriques, contexte.planifiees, contexte.toutesSeances]);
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
    <CadreWidget titre="Ma journée">
      <Text style={[typo.titre3, { color: p.texte }]}>{c.verdict}</Text>
      <Text style={[typo.petit, styles.phrase, { color: p.texteDoux }]}>{c.phrase}</Text>
      <View style={styles.trois}>
        {lignes.map((l) => (
          <View key={l.cle} style={styles.stat}>
            <StatCle etiquette={l.nom} valeur={l.valeur} note={l.note} petit />
          </View>
        ))}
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
  trois: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { flex: 1 },
  courbe: { marginTop: 12, gap: 4 },
  phrase: { marginTop: 2, marginBottom: 12 },
  jour: { marginTop: 12 },
});
