import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bloc } from '@/components/feuilles/Bloc';
import { CourbeRecordsSortie } from '@/components/graphes/CourbeRecordsSortie';
import { allureAxe } from '@/data/bilan/records-course';
import { texteRecordSimple } from '@/data/bilan/records-texte';
import { effortsSeconde, indexSeconde, recordADuree, texteDureeSeconde, type EffortsSeconde } from '@/data/outils/efforts-seconde';
import type { FluxBruts } from '@/data/outils/courbes-sortie';
import { useCourbeCourse } from '@/hooks/useCourbeCourse';
import { useRecordsVelo } from '@/hooks/useRecordsVelo';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les records de la sortie : la courbe de ses meilleurs efforts seconde par seconde (la meilleure moyenne sur chaque durée), avec tes records de tous les temps en pointillés.
// Course : l'allure sur chaque durée (dès 1 min). Vélo : la puissance (dès 1 s). On pose le doigt sur la courbe et on le glisse : la lecture au-dessus suit à la seconde près.
// Les autres sports n'ont pas cette courbe.
interface Props {
  brut: FluxBruts | null | undefined;
  famille: 'course' | 'velo';
  /** Date de la sortie (AAAA-MM-JJ). */
  iso: string;
  couleur: string;
  /** Le doigt est (ou n'est plus) sur la courbe : l'écran suspend le balayage des pages. */
  onGlisse?: (actif: boolean) => void;
}

/** La durée montrée au départ : 20 minutes (celle de ton niveau). */
const DUREE_DEPART = 1200;
/** La course n'a pas de courbe sous 1 min (une allure sur quelques secondes ne veut rien dire). */
const DUREE_MIN_COURSE = 60;

export function RecordsSortie({ brut, famille, iso, couleur, onGlisse }: Props) {
  const p = usePalette();
  const [choix, setChoix] = useState<number | null>(null);
  const [efforts, setEfforts] = useState<EffortsSeconde | null>(null);
  const annee = Number(iso.slice(0, 4)) || new Date().getFullYear();
  const course = famille === 'course';
  // Les records de tous les temps (en pointillés) : chargés seulement pour le sport de la sortie
  const refCourse = useCourbeCourse('pacedur', annee, course);
  const refVelo = useRecordsVelo(!course, annee);
  const toutTemps = course ? refCourse.courbeTout : refVelo.courbeTout;
  // Le calcul seconde par seconde (quelques millions d'opérations) part après l'affichage de la page, pour ne pas la figer
  useEffect(() => {
    setEfforts(null);
    const id = setTimeout(() => setEfforts(course ? effortsSeconde(brut?.vitesse?.map((v) => v * 3.6), brut?.temps, DUREE_MIN_COURSE) : effortsSeconde(brut?.watts, brut?.temps)), 30);
    return () => clearTimeout(id);
  }, [brut, course]);
  if (!efforts) return null;

  const unite = course ? 'allure' : 'W';
  const formater = (v: number): string => texteRecordSimple(v, unite);
  const indexChoisi = indexSeconde(efforts, choix ?? DUREE_DEPART);
  const duree = efforts.durees[indexChoisi];
  const valeur = efforts.valeurs[indexChoisi];
  const rec = recordADuree(toutTemps, duree);
  const record = rec?.valeur;
  // Une sortie qui égale ou dépasse le record de tous les temps l'est elle-même (elle fait partie des données). Entre deux durées connues, le record n'est qu'estimé : on ne conclut pas
  const estRecord = rec != null && rec.exact && valeur >= rec.valeur - 1e-6;
  const pourcent = record != null && record > 0 ? Math.round((valeur / record) * 100) : null;
  const distanceFaite = course ? `${texteRecordSimple((valeur * duree) / 3600, 'km')} en ${texteDureeSeconde(duree)}` : null;
  const grand = { fontFamily: police.titre800, fontSize: 30, lineHeight: 34, letterSpacing: -0.4 } as const;
  const approx = rec != null && !rec.exact ? '≈ ' : '';

  return (
    <Bloc titre="Records de la sortie">
      {/* La lecture, fixe au-dessus de la courbe : la durée touchée (à la seconde), la valeur de la sortie, ton record et le pourcentage (maquette 8) */}
      <View accessible accessibilityLabel={`${texteDureeSeconde(duree)} : ${formater(valeur)}${record != null ? (estRecord ? ', ton record' : `, ton record ${approx ? 'environ ' : ''}${formater(record)}`) : ''}`} style={styles.lecture}>
        <View style={{ flex: 1 }}>
          <Text style={[typo.micro, { color: p.texteMuet }]}>{texteDureeSeconde(duree)}</Text>
          <Text style={[grand, { color: couleur }]}>{formater(valeur)}</Text>
          {distanceFaite ? <Text style={[typo.petit, { color: p.texteDoux }]}>{distanceFaite}</Text> : null}
        </View>
        {record != null ? (
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[typo.micro, { color: p.texteMuet }]}>{estRecord ? 'Record' : 'Ton record'}</Text>
            <Text style={[typo.corpsFort, { color: p.texte }]}>{estRecord ? '✓ cette sortie' : `${approx}${formater(record)}${pourcent != null ? ` · ${pourcent} %` : ''}`}</Text>
          </View>
        ) : null}
      </View>
      <CourbeRecordsSortie
        efforts={efforts}
        toutTemps={toutTemps}
        course={course}
        formaterAxe={allureAxe}
        selection={indexChoisi}
        onSelection={(i) => setChoix(i == null ? null : (efforts.durees[i] ?? null))}
        couleur={couleur}
        onGlisse={onGlisse}
        etiquette={`Meilleurs efforts de la sortie, seconde par seconde : ${[60, 300, 1200, 3600].map((d) => efforts.durees[indexSeconde(efforts, d)]).filter((d, i, t) => t.indexOf(d) === i).map((d) => `${texteDureeSeconde(d)} ${formater(efforts.valeurs[indexSeconde(efforts, d)])}`).join(', ')}.`}
      />
    </Bloc>
  );
}

const styles = StyleSheet.create({
  lecture: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 6 },
});
