import { useEffect, useState } from 'react';
import { chargerPlanifiees, chargerPrevue } from '@/data/acces/api';
import { choisirPrevue } from '@/data/calendrier/analyse/plan';
import type { PrevueAnalyse } from '@/data/calendrier/analyse/plan';
import { dateDepuisJour, jourDepuisDate } from '@/data/outils/heure';
import { useAuth } from '@/stores/auth';
import type { Seance } from '@/data/types';

// La séance du calendrier à laquelle cette sortie répond : même jour, même sport, la durée la plus proche (voir choisirPrevue), lue avec sa structure (blocs, zones).
// `chargee` passe à vrai quand la lecture est finie, même sans séance prévue : l'analyse attend ce moment pour ne pas se refaire en deux temps.
export function usePrevueLiee(seance: Seance | null): { prevue: PrevueAnalyse | null; chargee: boolean } {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [etat, setEtat] = useState<{ prevue: PrevueAnalyse | null; chargee: boolean }>({ prevue: null, chargee: false });
  const id = seance?.id ?? null;
  const jour = seance ? String(seance.start_date_local).slice(0, 10) : null;
  const sport = seance?.sport ?? null;
  const duree = seance?.moving_time ?? null;

  useEffect(() => {
    if (!id || !jour || !sport) return;
    if (!userId) return setEtat({ prevue: null, chargee: true });
    let annule = false;
    void (async () => {
      // Une fenêtre de 3 jours de chaque côté : le lien choisi à la main peut viser une prévue d'un autre jour
      const decale = (n: number) => {
        const d = dateDepuisJour(jour);
        d.setDate(d.getDate() + n);
        return jourDepuisDate(d);
      };
      const liste = await chargerPlanifiees(userId, decale(-3), decale(3));
      // 1. le lien choisi à la main ; 2. sinon le rapprochement automatique du jour, sans les prévues mises sur « aucune » ni prises par une autre sortie
      const main = liste.data?.find((p) => p.activite_liee_id === id) ?? null;
      const auto = liste.data ? choisirPrevue({ sport, start_date_local: `${jour}T12:00:00`, moving_time: duree }, liste.data.filter((p) => !p.liee_aucune && !p.activite_liee_id)) : null;
      const choisie = main ?? auto;
      // La liste ne contient pas toujours la structure complète : on relit la séance choisie en entier
      const complete = choisie ? await chargerPrevue(userId, choisie.id) : null;
      if (annule) return;
      setEtat({ prevue: complete?.data ?? choisie ?? null, chargee: true });
    })();
    return () => {
      annule = true;
    };
  }, [id, jour, sport, duree, userId]);

  return etat;
}
