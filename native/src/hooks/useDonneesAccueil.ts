import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { donneesAccueilVides, famillesDe, type DonneesAccueil } from '@/data/accueil/accueil';
import { chargerAccueil } from '@/data/acces/chargement';
import { definirSources } from '@/stores/menu';
import { useSportsEtat } from '@/stores/sports';
import { useAuth } from '@/stores/auth';
import { useVersionAjouts } from '@/stores/ajouts';
import { useVersionCycles } from '@/stores/cycles';
import { useVersionEcarts } from '@/stores/ecarts';
import { useVersionObjectifs } from '@/stores/objectifs';
import { marquerAccueilCharge } from '@/stores/chargement';

const DELAI_ACCUEIL_MS = 60_000;

// Les données de l'Accueil : celles du compte connecté (lecture seule, via Supabase).
// Au premier chargement `chargement` est vrai ; ensuite, `recharger` (tirer pour actualiser) garde les données affichées.
export function useDonneesAccueil(): {
  donnees: DonneesAccueil | null;
  chargement: boolean;
  actualisation: boolean;
  recharger: () => Promise<void>;
} {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const sports = useSportsEtat();
  const versionEcarts = useVersionEcarts(); // les totaux et la charge changent quand une donnée est écartée
  // Tout ce qui change ailleurs dans l'app (une séance, une compétition, une note, un repos ajoutés ou supprimés au Calendrier, un objectif, un cycle)
  // fait relire l'Accueil en silence : plus besoin de le tirer pour l'actualiser.
  const versionAutres = useVersionAjouts() + useVersionObjectifs() + useVersionCycles();
  const [reel, setReel] = useState<{ userId: string; donnees: DonneesAccueil } | null>(null);
  const [actualisation, setActualisation] = useState(false);
  const chargeA = useRef<number | null>(null); // quand les données ont été lues pour la dernière fois (millisecondes)

  const charger = useCallback(async () => {
    if (!userId) return;
    try {
      const donnees = await chargerAccueil(userId);
      chargeA.current = Date.now();
      setReel({ userId, donnees });
    } catch (e) {
      // chargerAccueil ne lève pas ; on se protège quand même d'un échec inattendu pour ne jamais laisser l'écran bloqué
      console.error('[app/accueil]', e instanceof Error ? e.name : 'erreur');
      setReel({ userId, donnees: donneesAccueilVides('Impossible de charger tes données.') });
    }
  }, [userId]);

  // `sports.version` change quand on coche ou décoche un sport : on recharge pour recomposer l'Accueil
  useEffect(() => {
    void charger();
  }, [charger, sports.version, versionEcarts, versionAutres]);

  // Retour sur l'Accueil (depuis le Calendrier, le Bilan…) : si la dernière lecture date de plus d'une minute, on relit en silence
  // (une sortie Strava arrivée entre-temps, par exemple). Premier chargement encore en cours : rien à faire.
  useFocusEffect(
    useCallback(() => {
      if (userId && chargeA.current != null && Date.now() - chargeA.current > DELAI_ACCUEIL_MS) void charger();
    }, [userId, charger]),
  );

  // Les données d'un autre compte ne doivent jamais s'afficher : on ne garde que celles de l'utilisateur courant
  const donnees = reel && reel.userId === userId ? reel.donnees : null;

  useEffect(() => {
    // Les sources suivent les sports choisis puis les données du compte
    if (!donnees) return;
    definirSources(famillesDe({ ...donnees, sportsChoisis: null }), donnees.sportsChoisis, userId);
  }, [donnees]);

  // Dit à l'écran de chargement que l'Accueil est rempli : il peut s'effacer
  useEffect(() => {
    if (donnees) marquerAccueilCharge(true);
  }, [donnees]);

  const recharger = useCallback(async () => {
    setActualisation(true);
    try {
      await charger();
    } finally {
      setActualisation(false);
    }
  }, [charger]);

  return { donnees, chargement: !donnees, actualisation, recharger };
}
