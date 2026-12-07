import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { EcranSection } from '@/components/ecrans/EcranSection';
import { FeuilleFiltresSources } from '@/components/ecrans/FeuilleFiltresSources';
import { FeuilleSource } from '@/components/ecrans/FeuilleSource';
import { GrilleSources } from '@/components/ecrans/GrilleSources';
import { chargerConnexions, type ConnexionStrava } from '@/data/acces/api';
import { lireRetourStrava } from '@/data/acces/strava-oauth';
import { etatSource, nbFiltresActifs, SANS_FILTRE, type FiltresSources, type Source, SOURCES, sourcesParFamille } from '@/data/connexions/sources';
import { useAuth } from '@/stores/auth';
import { espace, rayon } from '@/theme/couleurs';
import { usePalette } from '@/theme/usePalette';
import { useToastErreur } from '@/stores/toast';

// Les connexions du compte : une grille de toutes les sources qu'on veut dans Rush (catalogue : data/connexions/sources.ts).
// Toucher une tuile ouvre sa feuille ; celle de Strava contient sa carte complète (connexion, synchro, déconnexion, voir CarteStrava).
export default function Connexions() {
  const p = usePalette();
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [etat, setEtat] = useState<{ strava: ConnexionStrava | null; nbActivites: number; nbNuits: number } | null>(null);
  const [erreur, setErreur] = useState('');
  const [ouverte, setOuverte] = useState<Source | null>(null);
  const [recherche, setRecherche] = useState('');
  const [filtres, setFiltres] = useState<FiltresSources>(SANS_FILTRE);
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  useToastErreur(erreur);

  const charger = useCallback(async () => {
    if (!userId) return;
    const r = await chargerConnexions(userId);
    setEtat(r.data);
    setErreur(r.erreur);
  }, [userId]);

  useEffect(() => {
    void charger();
  }, [charger]);

  // Retour de Strava par le lien profond (rush://strava…) : on rouvre la feuille de Strava, qui affiche le résultat
  useEffect(() => {
    const retour = (url: string | null | undefined) => {
      if (!lireRetourStrava(url)) return;
      setOuverte(SOURCES.find((s) => s.id === 'strava') ?? null);
      void charger();
    };
    const abonnement = Linking.addEventListener('url', ({ url }) => retour(url));
    void Linking.getInitialURL().then(retour);
    return () => abonnement.remove();
  }, [charger]);

  const strava = etat?.strava ?? null;
  const connectees = useMemo(() => new Set<string>(strava ? ['strava'] : []), [strava]);
  const nbActifs = nbFiltresActifs(filtres);
  const nbResultats = sourcesParFamille(connectees, recherche, filtres).reduce((n, f) => n + f.items.length, 0);

  return (
    <EcranSection>
      <View style={{ gap: espace.e4 }}>
        {!etat && !erreur ? <ActivityIndicator color={p.texteDoux} /> : null}
        {etat ? (
          <>
            <View style={styles.ligneRecherche}>
              <View style={{ flex: 1 }}>
                <ChampTexte
                  value={recherche}
                  onChangeText={setRecherche}
                  placeholder="Chercher une marque"
                  accessibilityLabel="Chercher une source"
                  autoCorrect={false}
                  autoCapitalize="none"
                  returnKeyType="search"
                  clearButtonMode="while-editing"
                />
              </View>
              <Pressable
                onPress={() => setFiltresOuverts(true)}
                accessibilityRole="button"
                accessibilityLabel={nbActifs > 0 ? `Filtres : ${nbActifs} actif${nbActifs > 1 ? 's' : ''}` : 'Filtres'}
                style={[styles.boutonFiltre, { backgroundColor: p.surface, borderColor: nbActifs > 0 ? p.texte : 'transparent' }]}
              >
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                  <Path d="M4 7h16M7 12h10M10 17h4" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" />
                </Svg>
                {nbActifs > 0 ? <View style={[styles.point, { backgroundColor: p.texte }]} /> : null}
              </Pressable>
            </View>
            <GrilleSources connectees={connectees} recherche={recherche} filtres={filtres} onChoisir={setOuverte} />
          </>
        ) : null}
      </View>
      <FeuilleFiltresSources ouvert={filtresOuverts} filtres={filtres} nbResultats={nbResultats} onChange={setFiltres} onFermer={() => setFiltresOuverts(false)} />
      <FeuilleSource
        source={ouverte}
        etat={ouverte ? etatSource(ouverte, connectees) : 'bientot'}
        strava={strava}
        nbActivites={etat?.nbActivites ?? 0}
        nbNuits={etat?.nbNuits ?? 0}
        onFermer={() => setOuverte(null)}
        onChange={() => void charger()}
      />
    </EcranSection>
  );
}

const styles = StyleSheet.create({
  ligneRecherche: { flexDirection: 'row', alignItems: 'center', gap: espace.e2 },
  boutonFiltre: { width: 48, height: 48, borderRadius: rayon.rond, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  point: { position: 'absolute', top: 6, right: 6, width: 10, height: 10, borderRadius: 5 },
});
