import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ObjectifSegments } from '@/components/graphes/ObjectifSegments';
import { Bouton } from '@/components/ui/Bouton';
import { avancement, avecForce, decimalesObjectif, normaliser, NOM_SPORT_BILAN, phraseVerdict } from '@/data/bilan/bilan';
import { formatNum } from '@/data/outils/format';
import { useDonneesBilan } from '@/hooks/useDonneesBilan';
import { useSeriesForceProgression } from '@/hooks/useHistoriqueProgression';
import { espace } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les objectifs d'une année : leur avancement, un toucher pour en modifier un, et « Ajouter un objectif ».
// On y arrive par le bouton « Voir les objectifs » du Résumé du Bilan, qui passe l'année et le sport choisi (famille de bilan, vide sur « Tous »).
const nomUnite = (u: string) => (u ? ` ${u}` : '');
// Famille de bilan d'un objectif → famille de couleur de l'app (la couleur désigne le sport)
const FAMILLE_COULEUR: Record<string, string> = { cyclisme: 'velo', course: 'course', natation: 'natation', musculation: 'muscu', hyrox: 'hyrox', autre: 'autre' };

export default function EcranObjectifs() {
  const p = usePalette();
  const router = useRouter();
  const bas = useSafeAreaInsets().bottom;
  const params = useLocalSearchParams<{ annee?: string; sport?: string }>();
  const maintenant = useMemo(() => new Date(), []);
  // `annee` vaut « tout » depuis le menu « Tout » du Bilan : les objectifs de toutes les années, du plus récent au plus ancien (chacun avec son année)
  const toutes_annees = params.annee === 'tout';
  const annee = /^\d{4}$/.test(String(params.annee ?? '')) ? Number(params.annee) : maintenant.getFullYear();
  const familleFiltre = params.sport && Object.hasOwn(NOM_SPORT_BILAN, params.sport) ? params.sport : null;
  const { brutes, objectifs, chargement, erreur } = useDonneesBilan();
  const carnet = useSeriesForceProgression(familleFiltre === 'musculation');
  const toutes = useMemo(() => avecForce(brutes.map(normaliser), carnet.series), [brutes, carnet.series]);
  // Sur un sport, seulement les objectifs de ce sport ; ceux « tous sports » n'apparaissent que sur « Tous »
  const avancements = useMemo(
    () =>
      objectifs
        .filter((o) => (toutes_annees || o.annee === annee) && (!familleFiltre || o.sport === familleFiltre))
        .sort((a, b) => b.annee - a.annee)
        .map((o) => ({ objectif: o, av: avancement(o, toutes, o.annee, maintenant) }))
        .filter((x): x is { objectif: (typeof objectifs)[number]; av: NonNullable<typeof x.av> } => !!x.av),
    [objectifs, annee, toutes_annees, familleFiltre, toutes, maintenant],
  );

  return (
    <ScrollView contentContainerStyle={[styles.contenu, { paddingBottom: bas + espace.e5 }]}>
      {chargement ? (
        <View accessible accessibilityLabel="Chargement des objectifs" style={styles.attente}>
          <ActivityIndicator color={p.texteDoux} />
        </View>
      ) : (
        <>
          {erreur ? <Text style={[typo.petit, { color: p.alerte }]}>{erreur}</Text> : null}
          <View>
            <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>
              {toutes_annees ? 'Tous les objectifs' : `Objectifs de ${annee}`}
            </Text>
            {avancements.length ? (
              <View style={styles.pistes}>
                {avancements.map(({ objectif, av }) => {
                  const dec = decimalesObjectif(av.modele.unit);
                  const unite = nomUnite(av.modele.unit);
                  const couleur = objectif.sport === 'tous' ? p.texte : couleurSport(p, FAMILLE_COULEUR[objectif.sport]);
                  // En gros : ce que mesure l'objectif ; en petit : son sport (« Tous » pour un objectif tous sports)
                  const nom = av.modele.label;
                  const sport = `${objectif.sport === 'tous' ? 'Tous' : NOM_SPORT_BILAN[objectif.sport]}${toutes_annees ? ` · ${objectif.annee}` : ''}`;
                  const verdict = phraseVerdict(av, (v) => formatNum(v, dec));
                  const repere = av.repere != null && av.repere < 100 ? `, tu devrais être à ${Math.round(av.repere)} pour cent` : '';
                  const lu = `${nom}, ${sport} : ${av.actuel == null ? 'valeur inconnue' : `${Math.round(av.pct)} pour cent${repere}`}${verdict.texte ? `. ${verdict.texte}` : ''}`;
                  return (
                    <Pressable
                      key={objectif.id}
                      onPress={() =>
                        router.push({
                          pathname: '/objectif',
                          params: { id: objectif.id, annee: String(objectif.annee), sport: objectif.sport, template: objectif.template, cible: String(objectif.target), actuel: objectif.currentManual != null ? String(objectif.currentManual) : '' },
                        })
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`${lu}. Modifier l'objectif`}
                      style={styles.caseObjectif}
                    >
                      <ObjectifSegments
                        nom={nom}
                        detail={sport}
                        famille={objectif.sport === 'tous' ? undefined : FAMILLE_COULEUR[objectif.sport]}
                        couleur={couleur}
                        pct={av.actuel == null ? null : av.pct}
                        attendu={av.repere != null && av.repere < 100 ? av.repere : null}
                        fait={av.actuel == null ? '—' : formatNum(av.actuel, dec)}
                        cible={`${formatNum(av.cible, dec)}${unite}`}
                        etiquette={lu}
                        verdict={verdict}
                      />
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <Text style={[typo.corps, { color: p.texteDoux, marginTop: espace.e3 }]}>Aucun objectif</Text>
            )}
            <View style={{ marginTop: espace.e3 }}>
              <Bouton variante="discret" onPress={() => router.push({ pathname: '/objectif', params: { annee: String(annee), ...(familleFiltre ? { sport: familleFiltre } : {}) } })}>
                Ajouter un objectif
              </Bouton>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenu: { padding: espace.e4, gap: espace.e4 },
  attente: { alignItems: 'center', paddingVertical: espace.e7 },
  pistes: { marginTop: espace.e3 },
  caseObjectif: { paddingVertical: espace.e3, minHeight: 44 },
});
