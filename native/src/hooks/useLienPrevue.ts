import { useCallback, useEffect, useMemo, useState } from 'react';
import { chargerPlanifiees, majLienPrevue } from '@/data/acces/api';
import { changementsLien, choixLien, LIEN_AUCUNE, LIEN_AUTO, prevuesProches } from '@/data/calendrier/lien-prevue-faite';
import { dateDepuisJour, jourDepuisDate } from '@/data/outils/heure';
import { nomDuType } from '@/data/sports/catalogue-sports';
import type { Prevue, Seance } from '@/data/types';
import { ajoutsChanges } from '@/stores/ajouts';
import { useAuth } from '@/stores/auth';

// Le lien d'une sortie avec une séance prévue, choisi à la main dans l'écran de modification (« Séance prévue » : Automatique, une séance proche, ou Aucune).
// Rien n'est écrit tant qu'on n'enregistre pas : `appliquer` écrit le choix sur les séances prévues concernées.
export function useLienPrevue(seance: Seance | null): {
  /** Faux tant que les séances prévues se chargent, ou s'il n'y en a aucune de proche (la ligne est alors cachée). */
  disponible: boolean;
  options: { cle: string; nom: string }[];
  valeur: string;
  choisir: (cle: string) => void;
  /** Le choix a changé par rapport à l'ouverture. */
  modifie: boolean;
  /** Écrit le choix en base ; renvoie un message d'erreur, vide si tout va bien. */
  appliquer: () => Promise<string>;
} {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [prevues, setPrevues] = useState<Prevue[] | null>(null);
  const [choix, setChoix] = useState<string | null>(null);
  const id = seance?.id ?? null;
  const jour = seance ? String(seance.start_date_local).slice(0, 10) : null;

  useEffect(() => {
    if (!id || !jour || !userId) return;
    let annule = false;
    const decale = (n: number) => {
      const d = dateDepuisJour(jour);
      d.setDate(d.getDate() + n);
      return jourDepuisDate(d);
    };
    void (async () => {
      const r = await chargerPlanifiees(userId, decale(-3), decale(3));
      if (!annule) setPrevues(r.data ?? []);
    })();
    return () => {
      annule = true;
    };
  }, [id, jour, userId]);

  const initial = seance && prevues ? choixLien(prevues, seance) : LIEN_AUTO;
  const valeur = choix ?? initial;
  const options = useMemo(() => {
    if (!seance || !prevues) return [];
    const libelle = (p: Prevue) => {
      const d = dateDepuisJour(String(p.date).slice(0, 10)).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
      return `${p.name || nomDuType(p.sport)} · ${d}`;
    };
    return [
      { cle: LIEN_AUTO, nom: 'Automatique' },
      ...prevuesProches(prevues, seance).map((p) => ({ cle: p.id, nom: libelle(p) })),
      { cle: LIEN_AUCUNE, nom: 'Aucune' },
    ];
  }, [prevues, seance]);

  const appliquer = useCallback(async (): Promise<string> => {
    if (!seance || !prevues || !userId || choix == null || choix === initial) return '';
    const changes = changementsLien(prevues, seance, choix);
    for (const c of changes) {
      const r = await majLienPrevue(userId, c.id, { activite_liee_id: c.activite_liee_id, liee_aucune: c.liee_aucune });
      if (r.erreur) return r.erreur;
    }
    if (changes.length) ajoutsChanges();
    return '';
  }, [seance, prevues, userId, choix, initial]);

  return { disponible: options.length > 2, options, valeur, choisir: setChoix, modifie: choix != null && choix !== initial, appliquer };
}
