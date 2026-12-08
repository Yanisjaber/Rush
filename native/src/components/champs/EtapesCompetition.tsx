import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ChampDuree } from '@/components/champs/ChampDuree';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { allureEtape, estTransition, NOM_DISCIPLINE, sportDeDiscipline, totalEtapes, type EtapeForm } from '@/data/calendrier/etapes-competition';
import { formatDuree } from '@/data/outils/format';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { couleurSportType } from '@/theme/sports';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les étapes d'un triathlon ou d'un duathlon : une carte par discipline (distance, temps cible, allure ou vitesse), les transitions en fines lignes entre elles,
// et le total en bas. Tout est facultatif ; le temps total ne s'affiche que quand chaque étape a un temps.
export function EtapesCompetition({ etapes, onChange }: { etapes: EtapeForm[]; onChange: (suite: EtapeForm[]) => void }) {
  const p = usePalette();
  const change = (i: number, suite: Partial<EtapeForm>) => onChange(etapes.map((e, k) => (k === i ? { ...e, ...suite } : e)));
  const total = totalEtapes(etapes);

  return (
    <View style={{ gap: espace.e3 }}>
      {etapes.map((e, i) => {
        const nom = NOM_DISCIPLINE[e.disc];
        // Le même nom deux fois en duathlon (course, vélo, course) : on numérote
        const numero = e.disc === 'run' && etapes.filter((x) => x.disc === 'run').length > 1 ? ` ${i === 0 ? 1 : 2}` : '';
        if (estTransition(e.disc)) {
          return (
            <View key={i} style={[styles.transition, { borderColor: p.trait }]}>
              <View style={styles.titre}>
                <View style={[styles.pastille, { backgroundColor: p.sportNeutre }]} />
                <Text style={[typo.petit, { color: p.texteDoux }]}>{nom}</Text>
              </View>
              <View style={[styles.minutes, { backgroundColor: p.surface }]}>
                <TextInput
                  value={e.minutes}
                  onChangeText={(t) => change(i, { heures: '', minutes: t.replace(/\D/g, '').slice(0, 2) })}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="0"
                  placeholderTextColor={p.texteMuet}
                  accessibilityLabel={`${nom}, minutes`}
                  style={[styles.saisieMinutes, { color: p.texte }]}
                />
                <Text style={[typo.petit, { color: p.texteDoux }]}>min</Text>
                <TextInput
                  value={e.secondes}
                  onChangeText={(t) => change(i, { heures: '', secondes: Number(t.replace(/\D/g, '').slice(0, 2)) > 59 ? '59' : t.replace(/\D/g, '').slice(0, 2) })}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="00"
                  placeholderTextColor={p.texteMuet}
                  accessibilityLabel={`${nom}, secondes`}
                  style={[styles.saisieMinutes, { color: p.texte }]}
                />
                <Text style={[typo.petit, { color: p.texteDoux }]}>s</Text>
              </View>
            </View>
          );
        }
        const sport = sportDeDiscipline(e.disc) as 'Swim' | 'Ride' | 'Run';
        const metres = e.disc === 'swim';
        const allure = allureEtape(e);
        return (
          <View key={i} style={[styles.carte, { backgroundColor: fondCarte(p) }]}>
            <View style={styles.titre}>
              <View style={[styles.pastille, { backgroundColor: couleurSportType(p, sport) }]} />
              <Text style={[typo.micro, { color: p.texteDoux }]}>{(nom + numero).toUpperCase()}</Text>
            </View>
            <View style={styles.champs}>
              <View style={{ flex: 1 }}>
                <ChampTexte
                  sur="surface"
                  etiquette={metres ? 'Distance (m)' : 'Distance (km)'}
                  value={e.distance}
                  onChangeText={(t) => change(i, { distance: t })}
                  keyboardType="decimal-pad"
                  maxLength={7}
                  accessibilityLabel={`${nom}${numero}, distance en ${metres ? 'mètres' : 'kilomètres'}`}
                />
              </View>
              <View style={{ flex: 1.2 }}>
                {metres ? (
                  // La nage se règle en minutes et secondes (26 min 30 s)
                  <ChampDuree etiquette="Temps cible" unites={['min', 's']} heures={e.minutes} minutes={e.secondes} onChange={(min, sec) => change(i, { heures: '', minutes: min, secondes: sec })} />
                ) : (
                  <ChampDuree etiquette="Temps cible" heures={e.heures} minutes={e.minutes} onChange={(heures, minutes) => change(i, { heures, minutes })} />
                )}
              </View>
            </View>
            {allure ? (
              <Text accessibilityLabel={`${allure.libelle} ${allure.valeur}`} style={[typo.corps, { color: p.texteDoux }]}>
                {allure.libelle} <Text style={{ fontFamily: police.texte600, color: p.texte }}>{allure.valeur}</Text>
              </Text>
            ) : null}
          </View>
        );
      })}
      <View style={styles.total}>
        <Text style={[typo.micro, { color: p.texteDoux }]}>TEMPS CIBLE TOTAL</Text>
        <Text accessibilityLabel={total != null ? `Temps cible total ${formatDuree(total)}` : 'Temps cible total pas encore connu'} style={[typo.titre3, { color: p.texte }]}>
          {total != null ? formatDuree(total) : '–'}
        </Text>
      </View>
      {total == null ? <Text style={[typo.petit, { color: p.texteDoux, paddingHorizontal: espace.e1 }]}>Remplis le temps de chaque étape pour voir le total. Il devient le temps cible de la compétition.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.bloc, padding: espace.e4, gap: espace.e3 },
  titre: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  pastille: { width: 8, height: 8, borderRadius: 4 },
  champs: { flexDirection: 'row', gap: espace.e2, alignItems: 'flex-end' },
  transition: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: espace.e4, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderStyle: 'dashed' },
  minutes: { flexDirection: 'row', alignItems: 'center', gap: espace.e1, height: 40, borderRadius: rayon.rond, paddingHorizontal: espace.e3 },
  saisieMinutes: { minWidth: 28, height: 40, textAlign: 'center', fontFamily: police.texte600, fontSize: 16, paddingVertical: 0 },
  total: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espace.e4 },
});
