import { StyleSheet, Text, View } from 'react-native';
import type { Analyse } from '@/data/calendrier/analyse/constats';
import { ANALYSE_SORTIE_GELEE } from '@/data/outils/ecrans-geles';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La page 4 d'une sortie : le compte rendu d'un coach (un titre, trois ou quatre phrases).
// Tout est calculé par le code (aucun modèle de langage) : voir data/calendrier/analyse/constats.ts.
interface Props {
  couleur: string;
  analyse: Analyse;
  /** Le nom de la séance du calendrier contre laquelle la sortie est jugée, s'il y en a une. */
  nomPlan: string | null;
}

export function PageAnalyseSortie({ couleur, analyse, nomPlan }: Props) {
  const p = usePalette();
  // Page gelée : le même « Disponible bientôt » que les onglets Santé et Coach (voir EcranBientot). Le vrai compte rendu reste intact plus bas.
  if (ANALYSE_SORTIE_GELEE) {
    const phrase = "L'analyse de ta sortie arrive bientôt : ce qui s'est bien passé, et ce qu'il y avait à ajuster.";
    return (
      <View style={styles.centre} accessible accessibilityLabel={`Analyse : disponible bientôt. ${phrase}`}>
        <View style={styles.statut}>
          <View style={[styles.pastille, { backgroundColor: p.traitFort }]} />
          <Text style={[typo.corpsFort, { color: p.texteDoux }]}>Bientôt</Text>
        </View>
        <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>Disponible bientôt</Text>
        <Text style={[typo.corps, { color: p.texteDoux, textAlign: 'center' }]}>{phrase}</Text>
      </View>
    );
  }
  return (
    <>
      <View style={{ gap: 2 }}>
        <Text style={[typo.micro, { color: p.texteDoux }]}>ANALYSE</Text>
        {/* Sans séance prévue reliée, rien à dire : le lien se règle dans la modification de la sortie (le crayon) */}
        {nomPlan ? <Text style={[typo.petit, { color: p.texteMuet }]}>{`Jugée contre ta séance prévue : ${nomPlan}`}</Text> : null}
      </View>

      {analyse.compteRendu ? (
        <View accessible accessibilityLabel={`${analyse.compteRendu.titre}. ${analyse.compteRendu.phrases.join(' ')}`} style={[styles.bloc, { backgroundColor: p.surface }]}>
          <Text style={[typo.titre2, { color: p.texte }]}>{analyse.compteRendu.titre}</Text>
          {analyse.compteRendu.phrases.map((ph, i) => (
            <Text key={i} style={[typo.corps, { color: p.texte }]}>{ph}</Text>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  centre: { alignItems: 'center', gap: espace.e3, paddingHorizontal: espace.e6, paddingTop: 120 },
  statut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  pastille: { width: 10, height: 10, borderRadius: 5 },
  titre: { fontFamily: police.titre800, fontSize: 28, lineHeight: 32, letterSpacing: -0.4, textAlign: 'center' },
  bloc: { borderRadius: rayon.base, paddingHorizontal: 14, paddingVertical: 14, gap: 10 },
});
