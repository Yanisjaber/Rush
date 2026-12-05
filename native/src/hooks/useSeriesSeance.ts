import { useCallback, useEffect, useState } from 'react';
import { ajouterSerie, chargerSeriesSeance, modifierSerie, ordonnerExercices, supprimerSerie, type BaseSerie, type ValeursSerieBase } from '@/data/acces/api';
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

  /**
   * Ajoute une série EN L'AFFICHANT TOUT DE SUITE (identifiant provisoire « tmp-… »), puis l'enregistre en arrière-plan :
   * `suite` se résout quand c'est fait (la série provisoire est alors remplacée par la vraie) ou échoue (elle est retirée de la liste, erreur renvoyée).
   */
  const ajouterVite = useCallback((base: BaseSerie, v: ValeursSerieBase): { provisoire: SerieForce; suite: Promise<{ erreur: string; serie: SerieForce | null }> } => {
    const provisoire: SerieForce = { id: `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, ...base, reps: v.reps, weight_kg: v.weight_kg, rir: v.rir ?? undefined, rest_s: null };
    majSeries((s) => [...s, provisoire]);
    const suite = (async () => {
      if (!userId) { majSeries((s) => s.filter((x) => x.id !== provisoire.id)); return { erreur: 'Tu dois être connecté.', serie: null }; }
      const r = await ajouterSerie(userId, base, v).catch(() => ({ data: null, erreur: "Impossible d'ajouter la série." }));
      if (r.erreur || !r.data) {
        majSeries((s) => s.filter((x) => x.id !== provisoire.id));
        return { erreur: r.erreur || "Impossible d'ajouter la série.", serie: null };
      }
      const vraie = r.data;
      majSeries((s) => s.map((x) => (x.id === provisoire.id ? vraie : x)));
      return { erreur: '', serie: vraie };
    })();
    return { provisoire, suite };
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

  /** Range les exercices dans cet ordre (clés des exercices) : en base et dans la liste affichée. */
  const ordonner = useCallback(async (ordre: string[]): Promise<string> => {
    if (!userId) return 'Tu dois être connecté.';
    majSeries((s) => s.map((x) => ({ ...x, position: Math.max(0, ordre.indexOf(x.exercise_key)) })));
    const r = await ordonnerExercices(userId, id, ordre);
    return r.erreur;
  }, [userId, id, majSeries]);

  return { series: courant?.series ?? [], erreur: courant?.erreur ?? '', chargement: !!actif && !!userId && !courant, ajouter, ajouterEtLire, ajouterVite, modifier, supprimer, ordonner };
}
