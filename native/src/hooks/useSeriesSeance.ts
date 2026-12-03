import { useEffect, useState } from 'react';
import { chargerSeriesSeance } from '@/data/acces/api';
import { useAuth } from '@/stores/auth';
import type { SerieForce } from '@/data/types';

export function useSeriesSeance(id: string, actif: boolean) {
  const userId = useAuth().session?.user.id;
  const [lu, setLu] = useState<{ id: string; userId: string; series: SerieForce[]; erreur: string } | null>(null);
  useEffect(() => {
    if (!actif || !userId || !id) return;
    let annule = false;
    chargerSeriesSeance(userId, id).then((r) => {
      if (!annule) setLu({ id, userId, series: r.data ?? [], erreur: r.erreur });
    }).catch(() => {
      if (!annule) setLu({ id, userId, series: [], erreur: 'Impossible de charger les séries.' });
    });
    return () => { annule = true; };
  }, [id, userId, actif]);
  const courant = lu?.id === id && lu.userId === userId ? lu : null;
  return { series: courant?.series ?? [], erreur: courant?.erreur ?? '', chargement: !!actif && !!userId && !courant };
}
