import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { BarreRecherche } from '@/components/ecrans/BarreRecherche';
import { EcranSection } from '@/components/ecrans/EcranSection';
import { FeuilleFiltresSources } from '@/components/ecrans/FeuilleFiltresSources';
import { FeuilleSource } from '@/components/ecrans/FeuilleSource';
import { GrilleSources } from '@/components/ecrans/GrilleSources';
import { lireEtatAppleSante, type EtatAppleSante } from '@/data/acces/apple-sante';
import { chargerConnexionPolar, chargerConnexionIntervals, chargerConnexionWahoo, chargerConnexionWhoop, chargerConnexionWithings, chargerConnexions, type ConnexionPolar, type ConnexionIntervals, type ConnexionStrava, type ConnexionWahoo, type ConnexionWhoop, type ConnexionWithings } from '@/data/acces/api';
import { lireRetourPolar } from '@/data/acces/polar-oauth';
import { lireRetourIntervals } from '@/data/acces/intervals-oauth';
import { lireRetourWahoo } from '@/data/acces/wahoo-oauth';
import { lireRetourWhoop } from '@/data/acces/whoop-oauth';
import { lireRetourWithings } from '@/data/acces/withings-oauth';
import { lireRetourStrava } from '@/data/acces/strava-oauth';
import { etatSource, nbFiltresActifs, SANS_FILTRE, type FiltresSources, type Source, SOURCES, sourcesParFamille } from '@/data/connexions/sources';
import { useAuth } from '@/stores/auth';
import { espace } from '@/theme/couleurs';
import { usePalette } from '@/theme/usePalette';
import { useToastErreur } from '@/stores/toast';

// Les connexions du compte : une grille de toutes les sources qu'on veut dans Rush (catalogue : data/connexions/sources.ts).
// Toucher une tuile ouvre sa feuille ; celle de Strava contient sa carte complète (connexion, synchro, déconnexion, voir CarteStrava).
export default function Connexions() {
  const p = usePalette();
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [etat, setEtat] = useState<{ strava: ConnexionStrava | null; nbActivites: number; nbNuits: number } | null>(null);
  const [polar, setPolar] = useState<ConnexionPolar | null>(null);
  const [intervals, setIntervals] = useState<ConnexionIntervals | null>(null);
  const [whoop, setWhoop] = useState<ConnexionWhoop | null>(null);
  const [wahoo, setWahoo] = useState<ConnexionWahoo | null>(null);
  const [withings, setWithings] = useState<ConnexionWithings | null>(null);
  const [apple, setApple] = useState<EtatAppleSante>({ actif: false, dernierImport: null });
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

  const chargerPolar = useCallback(async () => {
    if (!userId) return;
    const r = await chargerConnexionPolar(userId);
    if (!r.erreur) setPolar(r.data);
  }, [userId]);

  const chargerWithings = useCallback(async () => {
    if (!userId) return;
    const r = await chargerConnexionWithings(userId);
    if (!r.erreur) setWithings(r.data);
  }, [userId]);

  const chargerWhoop = useCallback(async () => {
    if (!userId) return;
    const r = await chargerConnexionWhoop(userId);
    if (!r.erreur) setWhoop(r.data);
  }, [userId]);

  const chargerWahoo = useCallback(async () => {
    if (!userId) return;
    const r = await chargerConnexionWahoo(userId);
    if (!r.erreur) setWahoo(r.data);
  }, [userId]);

  const chargerIntervals = useCallback(async () => {
    if (!userId) return;
    const r = await chargerConnexionIntervals(userId);
    if (!r.erreur) setIntervals(r.data);
  }, [userId]);

  const chargerApple = useCallback(async () => setApple(await lireEtatAppleSante()), []);

  useEffect(() => {
    void charger();
    void chargerApple();
    void chargerPolar();
    void chargerWithings();
    void chargerWhoop();
    void chargerWahoo();
    void chargerIntervals();
  }, [charger, chargerApple, chargerPolar, chargerWithings, chargerWhoop, chargerWahoo, chargerIntervals]);

  // Retour de Strava par le lien profond (rush://strava…) : on rouvre la feuille de Strava, qui affiche le résultat
  useEffect(() => {
    const retour = (url: string | null | undefined) => {
      if (lireRetourIntervals(url)) {
        setOuverte(SOURCES.find((s) => s.id === 'inter') ?? null);
        void chargerIntervals();
        return;
      }
      if (lireRetourWahoo(url)) {
        setOuverte(SOURCES.find((s) => s.id === 'wahoo') ?? null);
        void chargerWahoo();
        return;
      }
      if (lireRetourWhoop(url)) {
        setOuverte(SOURCES.find((s) => s.id === 'whoop') ?? null);
        void chargerWhoop();
        return;
      }
      if (lireRetourWithings(url)) {
        setOuverte(SOURCES.find((s) => s.id === 'withings') ?? null);
        void chargerWithings();
        return;
      }
      if (lireRetourPolar(url)) {
        setOuverte(SOURCES.find((s) => s.id === 'polar') ?? null);
        void chargerPolar();
        return;
      }
      if (!lireRetourStrava(url)) return;
      setOuverte(SOURCES.find((s) => s.id === 'strava') ?? null);
      void charger();
    };
    const abonnement = Linking.addEventListener('url', ({ url }) => retour(url));
    void Linking.getInitialURL().then(retour);
    return () => abonnement.remove();
  }, [charger, chargerPolar, chargerWithings, chargerWhoop, chargerWahoo, chargerIntervals]);

  const strava = etat?.strava ?? null;
  const connectees = useMemo(() => new Set<string>([...(strava ? ['strava'] : []), ...(apple.actif ? ['apple'] : []), ...(polar ? ['polar'] : []), ...(withings ? ['withings'] : []), ...(whoop ? ['whoop'] : []), ...(wahoo ? ['wahoo'] : []), ...(intervals ? ['inter'] : [])]), [strava, apple.actif, polar, withings, whoop, wahoo, intervals]);
  const nbActifs = nbFiltresActifs(filtres);
  const nbResultats = sourcesParFamille(connectees, recherche, filtres).reduce((n, f) => n + f.items.length, 0);

  return (
    <EcranSection>
      <View style={{ gap: espace.e4 }}>
        {!etat && !erreur ? <ActivityIndicator color={p.texteDoux} /> : null}
        {etat ? (
          <>
            <BarreRecherche recherche={recherche} onRecherche={setRecherche} nbFiltres={nbActifs} onFiltres={() => setFiltresOuverts(true)} />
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
        userId={userId}
        apple={apple}
        polar={polar}
        withings={withings}
        whoop={whoop}
        wahoo={wahoo}
        intervals={intervals}
        onChangeApple={() => void chargerApple()}
        onFermer={() => setOuverte(null)}
        onChange={() => void charger()}
        onChangePolar={() => void chargerPolar()}
        onChangeWithings={() => void chargerWithings()}
        onChangeWhoop={() => void chargerWhoop()}
        onChangeWahoo={() => void chargerWahoo()}
        onChangeIntervals={() => void chargerIntervals()}
      />
    </EcranSection>
  );
}
