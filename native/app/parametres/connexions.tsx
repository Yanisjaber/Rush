import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { EcranSection } from '@/components/ecrans/EcranSection';
import { FeuilleSource } from '@/components/ecrans/FeuilleSource';
import { GrilleSources } from '@/components/ecrans/GrilleSources';
import { chargerConnexions, type ConnexionStrava } from '@/data/acces/api';
import { lireRetourStrava } from '@/data/acces/strava-oauth';
import { etatSource, type Source, SOURCES } from '@/data/connexions/sources';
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
  const [erreur, setErreur] = useState('');
  const [ouverte, setOuverte] = useState<Source | null>(null);
  const [recherche, setRecherche] = useState('');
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

  return (
    <EcranSection>
      <View style={{ gap: espace.e4 }}>
        {!etat && !erreur ? <ActivityIndicator color={p.texteDoux} /> : null}
        {etat ? (
          <>
            <ChampTexte
              value={recherche}
              onChangeText={setRecherche}
              placeholder="Chercher une marque ou une donnée"
              accessibilityLabel="Chercher une source"
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
            <GrilleSources connectees={connectees} recherche={recherche} onChoisir={setOuverte} />
          </>
        ) : null}
      </View>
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
