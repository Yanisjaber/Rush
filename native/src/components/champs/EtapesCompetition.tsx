import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ChampTemps } from '@/components/champs/ChampTemps';
import { allureEtape, estTransition, NOM_DISCIPLINE, sportDeDiscipline, totalDepuisEtapes, type EtapeForm, type TempsForm } from '@/data/calendrier/etapes-competition';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { couleurSportType } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les étapes d'un triathlon ou d'un duathlon : une carte par discipline (distance, temps cible, allure ou vitesse), les transitions en fines lignes entre elles,
// et le temps total en bas. Le total se remplit tout seul avec la somme des temps dès qu'on change un temps (quand chaque étape en a un) ; on peut aussi le taper à la main.
export function EtapesCompetition({ etapes, total, onChange }: { etapes: EtapeForm[]; total: TempsForm; onChange: (etapes: EtapeForm[], total: TempsForm) => void }) {
  const p = usePalette();
  const change = (i: number, suite: Partial<EtapeForm>) => {
    const nouvelles = etapes.map((e, k) => (k === i ? { ...e, ...suite } : e));
    // Changer un temps met le total à jour ; changer une distance le laisse tel quel
    const touche = ['heures', 'minutes', 'secondes'].some((c) => c in suite);
    onChange(nouvelles, (touche ? totalDepuisEtapes(nouvelles) : null) ?? total);
  };

  return (
    <View style={{ gap: espace.e3 }}>
      {etapes.map((e, i) => {
        const nom = NOM_DISCIPLINE[e.disc];
        // Le même nom deux fois en duathlon (course, vélo, course) : on numérote
        const numero = e.disc === 'run' && etapes.filter((x) => x.disc === 'run').length > 1 ? ` ${i === 0 ? 1 : 2}` : '';
        if (estTransition(e.disc)) {
          return (
            <View key={i} style={[styles.transition, { borderColor: p.traitFort }]}>
              <View style={styles.titre}>
                <View style={[styles.pastille, { backgroundColor: p.sportNeutre }]} />
                <Text style={[typo.petit, { color: p.texteDoux }]}>{nom}</Text>
              </View>
              <ChampTemps compact sansHeures etiquette={nom} valeur={{ heures: e.heures, minutes: e.minutes, secondes: e.secondes }} onChange={(t) => change(i, t)} />
            </View>
          );
        }
        const sport = sportDeDiscipline(e.disc) as 'Swim' | 'Ride' | 'Run';
        const metres = e.disc === 'swim';
        const allure = allureEtape(e);
        return (
          <View key={i} style={[styles.carte, { backgroundColor: fondCarte(p) }]}>
            <View style={styles.ligne}>
              <View style={styles.titre}>
                <View style={[styles.pastille, { backgroundColor: couleurSportType(p, sport) }]} />
                <Text style={[typo.micro, { color: p.texteDoux }]}>{(nom + numero).toUpperCase()}</Text>
              </View>
              <View style={[styles.distance, { backgroundColor: p.surface2 }]}>
                <TextInput
                  value={e.distance}
                  onChangeText={(t) => change(i, { distance: t })}
                  keyboardType="decimal-pad"
                  maxLength={7}
                  placeholder="0"
                  placeholderTextColor={p.texteMuet}
                  accessibilityLabel={`${nom}${numero}, distance en ${metres ? 'mètres' : 'kilomètres'}`}
                  style={[styles.saisieDistance, { color: p.texte }]}
                />
                <Text style={[typo.petit, { color: p.texteDoux }]}>{metres ? 'm' : 'km'}</Text>
              </View>
            </View>
            <View style={styles.ligne}>
              <ChampTemps compact etiquette={`${nom}${numero}, temps cible`} valeur={{ heures: e.heures, minutes: e.minutes, secondes: e.secondes }} onChange={(t) => change(i, t)} />
              {allure ? (
                <Text accessibilityLabel={`${allure.libelle} ${allure.valeur}`} style={[typo.petit, { color: p.texteDoux }]}>
                  {allure.valeur}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
      <View style={[styles.ligne, { paddingHorizontal: espace.e1 }]}>
        <Text style={[typo.micro, { color: p.texteDoux }]}>TOTAL</Text>
        <ChampTemps compact etiquette="Temps cible total" valeur={total} onChange={(t) => onChange(etapes, t)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.bloc, padding: espace.e4, gap: espace.e3 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espace.e2 },
  titre: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  pastille: { width: 8, height: 8, borderRadius: 4 },
  distance: { flexDirection: 'row', alignItems: 'center', gap: espace.e1, height: 40, minWidth: 110, borderRadius: rayon.rond, paddingHorizontal: espace.e3 },
  saisieDistance: { flex: 1, minWidth: 56, height: 40, textAlign: 'right', fontFamily: police.texte600, fontSize: 16, paddingVertical: 0 },
  transition: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, paddingHorizontal: espace.e2, borderTopWidth: 1, borderBottomWidth: 1, borderStyle: 'dashed' },
});
