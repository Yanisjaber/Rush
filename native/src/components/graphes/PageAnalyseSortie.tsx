import { StyleSheet, Text, View } from 'react-native';
import type { Analyse } from '@/data/calendrier/analyse/constats';
import { rayon } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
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
  bloc: { borderRadius: rayon.base, paddingHorizontal: 14, paddingVertical: 14, gap: 10 },
});
