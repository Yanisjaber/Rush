import { useCallback, useEffect, useState } from 'react';
import { chargerPlanifiees, chargerSeancesPeriode, majLienPrevue } from '@/data/acces/api';
import { changementsLien, LIEN_AUCUNE, prevueReliee, prevuesProches } from '@/data/calendrier/lien-prevue-faite';
import { dateDepuisJour, jourDepuisDate } from '@/data/outils/heure';
import type { Prevue, Seance } from '@/data/types';
import { ajoutsChanges } from '@/stores/ajouts';
import { useAuth } from '@/stores/auth';

// Le lien d'une sortie avec une séance prévue, choisi à la main depuis la pastille « Lien » de l'écran de modification.
// La liste : les séances prévues du même sport à 7 jours près, sans celles déjà prises par une autre sortie. Si l'app a déjà relié une séance toute seule, c'est elle qui est choisie à l'ouverture.
// Rien n'est écrit tant qu'on n'enregistre pas : `appliquer` écrit le choix sur les séances prévues concernées.
export interface LienPrevue {
  /** Les séances prévues proposées. */
  candidates: Prevue[];
  /** L'id de la séance prévue choisie (null = aucune). */
  selection: string | null;
  /** La séance reliée à l'ouverture venait du rapprochement automatique (pas d'un choix à la main). */
  autoAOuverture: string | null;
  /** Faux pendant le chargement. */
  pret: boolean;
  choisir: (id: string | null) => void;
  /** Le choix a changé par rapport à l'ouverture. */
  modifie: boolean;
  /** Écrit le choix en base ; renvoie un message d'erreur, vide si tout va bien. */
  appliquer: () => Promise<string>;
}

const FENETRE = 7;

export function useLienPrevue(seance: Seance | null): LienPrevue {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [donnees, setDonnees] = useState<{ prevues: Prevue[]; seances: Seance[] } | null>(null);
  const [choix, setChoix] = useState<string | null | undefined>(undefined); // undefined = pas encore touché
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
      // Les sorties de la période servent à savoir quelles séances prévues sont déjà prises par une autre sortie
      const [p, s] = await Promise.all([chargerPlanifiees(userId, decale(-FENETRE), decale(FENETRE)), chargerSeancesPeriode(userId, decale(-FENETRE), decale(FENETRE))]);
      if (!annule) setDonnees({ prevues: p.data ?? [], seances: s.data ?? [] });
    })();
    return () => {
      annule = true;
    };
  }, [id, jour, userId]);

  // Sans les données de la sortie ouverte dans la liste (elle y est normalement), on l'ajoute pour que le rapprochement la compte
  const seancesPeriode = donnees && seance ? (donnees.seances.some((s) => s.id === seance.id) ? donnees.seances : [...donnees.seances, seance]) : [];
  const initiale = donnees && seance ? prevueReliee(donnees.prevues, seancesPeriode, seance.id) : null;
  const selection = choix === undefined ? initiale : choix;
  const candidates = donnees && seance ? prevuesProches(donnees.prevues, seance, seancesPeriode) : [];
  // Le lien venait du rapprochement automatique : pas de lien à la main (activite_liee_id) vers cette sortie
  const autoAOuverture = donnees && initiale && !donnees.prevues.some((p) => p.activite_liee_id === id) ? initiale : null;

  const appliquer = useCallback(async (): Promise<string> => {
    if (!seance || !donnees || !userId || choix === undefined || choix === initiale) return '';
    // « Aucune » (null) : on marque les prévues du jour ; une séance choisie : lien à la main
    const changes = changementsLien(donnees.prevues, seance, choix ?? LIEN_AUCUNE);
    for (const c of changes) {
      const r = await majLienPrevue(userId, c.id, { activite_liee_id: c.activite_liee_id, liee_aucune: c.liee_aucune });
      if (r.erreur) return r.erreur;
    }
    if (changes.length) ajoutsChanges();
    return '';
  }, [seance, donnees, userId, choix, initiale]);

  return { candidates, selection, autoAOuverture, pret: donnees != null, choisir: setChoix, modifie: choix !== undefined && choix !== initiale, appliquer };
}
