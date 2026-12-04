import { useCallback, useEffect, useState } from 'react';
import { ajouterSerie, chargerSeriesSeance, modifierSerie, supprimerSerie, type BaseSerie, type ValeursSerieBase } from '@/data/acces/api';
import { trierSeries } from '@/data/sports/edition-serie';
import { useAuth } from '@/stores/auth';
import type { SerieForce } from '@/data/types';

/** Les séries d'une séance de muscu, et de quoi les modifier : chaque action renvoie '' si tout s'est bien passé, sinon le message d'erreur. */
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

  /** Remplace la liste lue (si elle est toujours celle de cette séance et de ce compte). */
  const majSeries = useCallback((f: (s: SerieForce[]) => SerieForce[]) => {
    setLu((c) => (c && c.id === id && c.userId === userId ? { ...c, series: trierSeries(f(c.series)) } : c));
  }, [id, userId]);

  /** Ajoute une série et renvoie la ligne créée (erreur vide si tout s'est bien passé). */
  const ajouterEtLire = useCallback(async (base: BaseSerie, v: ValeursSerieBase): Promise<{ erreur: string; serie: SerieForce | null }> => {
    if (!userId) return { erreur: 'Tu dois être connecté.', serie: null };
    const r = await ajouterSerie(userId, base, v);
    if (r.erreur || !r.data) return { erreur: r.erreur || "Impossible d'ajouter la série.", serie: null };
    const nouvelle = r.data;
    majSeries((s) => [...s, nouvelle]);
    return { erreur: '', serie: nouvelle };
  }, [userId, majSeries]);

  const ajouter = useCallback(async (base: BaseSerie, v: ValeursSerieBase): Promise<string> => (await ajouterEtLire(base, v)).erreur, [ajouterEtLire]);

  const modifier = useCallback(async (serieId: string, v: ValeursSerieBase): Promise<string> => {
    if (!userId) return 'Tu dois être connecté.';
    const r = await modifierSerie(userId, serieId, v);
    if (r.erreur || !r.data) return r.erreur || 'Impossible de modifier la série.';
    const maj = r.data;
    majSeries((s) => s.map((x) => (x.id === serieId ? maj : x)));
    return '';
  }, [userId, majSeries]);

  const supprimer = useCallback(async (serieId: string): Promise<string> => {
    if (!userId) return 'Tu dois être connecté.';
    const r = await supprimerSerie(userId, serieId);
    if (r.erreur) return r.erreur;
    majSeries((s) => s.filter((x) => x.id !== serieId));
    return '';
  }, [userId, majSeries]);

  return { series: courant?.series ?? [], erreur: courant?.erreur ?? '', chargement: !!actif && !!userId && !courant, ajouter, ajouterEtLire, modifier, supprimer };
}
