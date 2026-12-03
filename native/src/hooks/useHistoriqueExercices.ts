import { useEffect, useMemo, useState } from 'react';
import { chargerHistoriqueExercices } from '@/data/acces/api';
import { useAuth } from '@/stores/auth';
import type { SerieForce } from '@/data/types';

/**
 * L'historique complet des exercices donnés (toutes les séances) : pour comparer la séance du jour (écart de charge, record) et pour la page détail d'un exercice.
 * `series` reste vide tant que ça charge ou en cas d'erreur : la carte de la séance s'affiche alors sans comparaison, la page de l'exercice dit l'erreur.
 */
export function useHistoriqueExercices(cles: string[]) {
  const userId = useAuth().session?.user.id;
  const clef = useMemo(() => [...new Set(cles)].sort().join('|'), [cles]);
  const [lu, setLu] = useState<{ clef: string; userId: string; series: SerieForce[]; erreur: string } | null>(null);
  useEffect(() => {
    if (!userId || !clef) return;
    let annule = false;
    chargerHistoriqueExercices(userId, clef.split('|'))
      .then((r) => { if (!annule) setLu({ clef, userId, series: r.data ?? [], erreur: r.erreur }); })
      .catch(() => { if (!annule) setLu({ clef, userId, series: [], erreur: "Impossible de charger l'historique de cet exercice." }); });
    return () => { annule = true; };
  }, [clef, userId]);
  const courant = lu?.clef === clef && lu.userId === userId ? lu : null;
  return { series: courant?.series ?? [], erreur: courant?.erreur ?? '', chargement: !!userId && !!clef && !courant };
}
