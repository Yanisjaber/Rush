import { StyleSheet, Text, View } from 'react-native';
import { ChampTemps } from '@/components/champs/ChampTemps';
import { ChampTexte } from '@/components/champs/ChampTexte';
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
            <View key={i} style={[styles.transition, { borderColor: p.trait }]}>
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
              <View style={{ flexShrink: 0 }}>
                <ChampTemps etiquette="Temps cible" valeur={{ heures: e.heures, minutes: e.minutes, secondes: e.secondes }} onChange={(t) => change(i, t)} />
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
      <View style={[styles.carteTotal, { backgroundColor: fondCarte(p) }]}>
        <ChampTemps etiquette="Temps cible total" valeur={total} onChange={(t) => onChange(etapes, t)} />
        <Text style={[typo.petit, { color: p.texteDoux }]}>Il se met à jour dès que tu changes le temps d'une étape. Tu peux aussi le taper.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.bloc, padding: espace.e4, gap: espace.e3 },
  titre: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  champs: { flexDirection: 'row', gap: espace.e2, alignItems: 'flex-end' },
  pastille: { width: 8, height: 8, borderRadius: 4 },
  transition: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: espace.e4, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderStyle: 'dashed' },
  carteTotal: { borderRadius: rayon.bloc, padding: espace.e4, gap: espace.e3 },
});
