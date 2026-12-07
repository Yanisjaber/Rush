import { useCallback, useEffect, useMemo, useState } from 'react';
import { chargerMesuresSante, chargerSommeil } from '@/data/acces/api';
import { fusionnerNuits, nuitsDepuisApple } from '@/data/sante/apple-sante';
import type { Nuit } from '@/data/types';
import { useAuth } from '@/stores/auth';

// Les nuits de l'onglet Santé (lecture seule).
export function useDonneesSommeil(): {
  nuits: Nuit[];
  chargement: boolean;
  erreur: string;
  actualisation: boolean;
  userId: string | null;
  recharger: () => Promise<void>;
  rechargerSilencieux: () => Promise<void>;
} {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [reel, setReel] = useState<{ userId: string; nuits: Nuit[]; erreur: string } | null>(null);
  const [actualisation, setActualisation] = useState(false);

  const charger = useCallback(async () => {
    if (!userId) return;
    const [r, mesures] = await Promise.all([chargerSommeil(userId, 90), chargerMesuresSante(userId, 90)]);
    // Les nuits d'Apple Santé complètent celles de Garmin pour les dates où Garmin n'a rien. Un échec de la lecture des mesures ne cache pas les nuits Garmin.
    const apple = nuitsDepuisApple(mesures.data ?? []);
    setReel({ userId, nuits: fusionnerNuits(r.data ?? [], apple), erreur: r.erreur });
  }, [userId]);

  useEffect(() => {
    void charger();
  }, [charger]);

  const recharger = useCallback(async () => {
    setActualisation(true);
    try {
      await charger();
    } finally {
      setActualisation(false);
    }
  }, [charger]);

  // Les nuits d'un autre compte ne s'affichent jamais
  const lot = reel && reel.userId === userId ? reel : null;
  return { nuits: lot?.nuits ?? [], chargement: !lot, erreur: lot?.erreur ?? '', actualisation, userId, recharger, rechargerSilencieux: charger };
}
