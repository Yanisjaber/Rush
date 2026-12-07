import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CarteAppleSante } from '@/components/ecrans/CarteAppleSante';
import { CartePolar } from '@/components/ecrans/CartePolar';
import { CarteIntervals } from '@/components/ecrans/CarteIntervals';
import { CarteWahoo } from '@/components/ecrans/CarteWahoo';
import { CarteWhoop } from '@/components/ecrans/CarteWhoop';
import { CarteWithings } from '@/components/ecrans/CarteWithings';
import { CarteStrava } from '@/components/ecrans/CarteStrava';
import { BandeauSource, IconeEtat, motEtat } from '@/components/ecrans/GrilleSources';
import { Bouton } from '@/components/ui/Bouton';
import { ToastHote } from '@/components/ui/ToastHote';
import type { ConnexionPolar, ConnexionIntervals, ConnexionStrava, ConnexionWahoo, ConnexionWhoop, ConnexionWithings } from '@/data/acces/api';
import type { EtatAppleSante } from '@/data/acces/apple-sante';
import { categoriesDe, type EtatSource, type Source } from '@/data/connexions/sources';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La feuille de détail d'une source (on y arrive en touchant sa tuile dans la grille).
// Strava : sa carte complète (connexion, synchro, déconnexion), la même logique qu'avant. Les autres : ce que la source apporte et son état.
interface Props {
  source: Source | null;
  etat: EtatSource;
  strava: ConnexionStrava | null;
  nbActivites: number;
  nbNuits: number;
  userId: string | null;
  apple: EtatAppleSante;
  polar: ConnexionPolar | null;
  withings: ConnexionWithings | null;
  whoop: ConnexionWhoop | null;
  wahoo: ConnexionWahoo | null;
  intervals: ConnexionIntervals | null;
  /** Relit l'état d'Apple Santé (après une connexion, un import ou un arrêt). */
  onChangeApple: () => void;
  onFermer: () => void;
  /** Relit les connexions (après une connexion ou une déconnexion de Strava). */
  onChange: () => void;
  /** Relit la connexion Polar. */
  onChangePolar: () => void;
  /** Relit la connexion Withings. */
  onChangeWithings: () => void;
  /** Relit la connexion Whoop. */
  onChangeWhoop: () => void;
  /** Relit la connexion Wahoo. */
  onChangeWahoo: () => void;
  /** Relit la connexion Intervals.icu. */
  onChangeIntervals: () => void;
}

export function FeuilleSource({ source, etat, strava, nbActivites, nbNuits, userId, apple, polar, withings, whoop, wahoo, intervals, onChangeApple, onFermer, onChange, onChangePolar, onChangeWithings, onChangeWhoop, onChangeWahoo, onChangeIntervals }: Props) {
  const p = usePalette();
  const bas = useSafeAreaInsets().bottom;
  const couleurEtat = etat === 'connecte' ? p.ok : p.texteDoux;
  return (
    <Modal visible={!!source} transparent animationType="fade" onRequestClose={onFermer}>
      <Pressable accessibilityLabel="Fermer" accessibilityRole="button" onPress={onFermer} style={styles.fond} />
      <View style={styles.conteneur} pointerEvents="box-none">
        <View style={[styles.feuille, { backgroundColor: p.surface2, borderColor: p.traitFort, paddingBottom: bas + espace.e4 }]}>
          <View style={[styles.poignee, { backgroundColor: p.traitFort }]} />
          {source ? (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: espace.e3 }}>
              {source.id === 'strava' ? (
                // la carte Strava est complète : elle garde sa bannière, son état et ses boutons
                <CarteStrava strava={strava} nbActivites={nbActivites} onChange={onChange} avantNaviguer={onFermer} />
              ) : (
                <View style={[styles.carteSource, { backgroundColor: p.surface }]}>
                  <BandeauSource source={source} />
                  <View style={styles.corpsSource}>
                  <View style={styles.entete}>
                    <Text accessibilityRole="header" style={[typo.titre2, { color: p.texte }]}>
                      {source.nom}
                    </Text>
                    <View accessible accessibilityLabel={`${source.nom} : ${motEtat(etat, source)}`} style={[styles.pastilleEtat, { borderColor: etat === 'connecte' ? p.ok : p.traitFort }]}>
                      {etat === 'disponible' ? null : <IconeEtat etat={etat} couleur={couleurEtat} />}
                      <Text style={[typo.petit, { fontFamily: police.texte600, color: couleurEtat }]}>{etat === 'connecte' ? 'Connecté' : etat === 'disponible' ? 'Disponible' : source.viaStrava ? 'Via Strava' : 'Bientôt'}</Text>
                    </View>
                  </View>
                  {source.id === 'apple' ? null : <Text style={[typo.corps, { color: p.texteDoux }]}>{source.phrase}</Text>}
                  <View style={styles.puces}>
                    {[...(source.id === 'apple' ? [] : categoriesDe(source.id)), ...source.apporte.filter((d) => !categoriesDe(source.id).some((c) => c === d))].map((d) => (
                      <View key={d} style={[styles.puce, { borderColor: p.traitFort }]}>
                        <Text style={[typo.micro, { color: p.texteDoux, textTransform: 'none', letterSpacing: 0 }]}>{d}</Text>
                      </View>
                    ))}
                    {source.id === 'garmin' && nbNuits > 0 ? (
                      <View style={[styles.puce, { borderColor: p.traitFort }]}>
                        <Text style={[typo.micro, { color: p.texteDoux, textTransform: 'none', letterSpacing: 0 }]}>{`${nbNuits} nuit${nbNuits > 1 ? 's' : ''} importée${nbNuits > 1 ? 's' : ''}`}</Text>
                      </View>
                    ) : null}
                  </View>
                  {source.id === 'inter' ? <CarteIntervals intervals={intervals} userId={userId} onChange={onChangeIntervals} /> : null}
                  {source.id === 'wahoo' ? <CarteWahoo wahoo={wahoo} onChange={onChangeWahoo} /> : null}
                  {source.id === 'whoop' ? <CarteWhoop whoop={whoop} userId={userId} onChange={onChangeWhoop} /> : null}
                  {source.id === 'withings' ? <CarteWithings withings={withings} userId={userId} onChange={onChangeWithings} /> : null}
                  {source.id === 'polar' ? <CartePolar polar={polar} onChange={onChangePolar} /> : null}
                  {source.id === 'apple' ? <CarteAppleSante userId={userId} etat={apple} onChange={onChangeApple} /> : null}
                  {etat === 'bientot' && source.viaStrava ? <Text style={[typo.petit, { color: p.texteMuet }]}>{`Pas de connexion directe, mais tes séances ${source.nom} arrivent déjà dans Rush si ${source.nom} est relié à ton compte Strava (dans l'app ${source.nom}), puis que tu connectes Strava ici.`}</Text> : null}
                  {etat === 'bientot' && !source.viaStrava ? <Text style={[typo.petit, { color: p.texteMuet }]}>Pas encore disponible : la connexion demande un accès à débloquer chez la marque.</Text> : null}
                  </View>
                </View>
              )}
              <Bouton variante="discret" onPress={onFermer}>
                Fermer
              </Bouton>
            </ScrollView>
          ) : null}
        </View>
      </View>
      <ToastHote />
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.55)' },
  conteneur: { flex: 1, justifyContent: 'flex-end' },
  feuille: { maxHeight: '92%', borderTopWidth: 1, borderTopLeftRadius: rayon.bloc, borderTopRightRadius: rayon.bloc, paddingHorizontal: espace.e4, paddingTop: 10, gap: espace.e3 },
  poignee: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: 4 },
  carteSource: { borderRadius: rayon.bloc, overflow: 'hidden' },
  corpsSource: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 24, gap: espace.e3 },
  entete: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: espace.e2 },
  pastilleEtat: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: rayon.rond, paddingHorizontal: 12, minHeight: 28 },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  puce: { borderWidth: 1, borderRadius: rayon.rond, paddingHorizontal: 10, minHeight: 28, justifyContent: 'center' },
});
