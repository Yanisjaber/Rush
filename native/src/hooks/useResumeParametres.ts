import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { chargerConnexions, chargerProfilComplet, type ConnexionStrava } from '@/data/acces/api';
import { resumeParametres, type ResumeParametres } from '@/data/reglages/parametres';
import type { LigneProfil } from '@/data/reglages/profil';
import { useSportsChoisis } from '@/hooks/useSportsChoisis';
import { useAuth } from '@/stores/auth';
import { SPORTS, type CleSport } from '@/theme/sports';

// Le dernier profil lu, par compte : « Mon compte » s'ouvre avec le prénom déjà là (il est relu en arrière-plan), au lieu de l'attendre du réseau à chaque ouverture.
const memoireProfil = new Map<string, LigneProfil | null>();

/** Lit le profil du compte et le garde en mémoire (appelé au lancement par le rond de profil, pour que Mon compte soit prêt à l'ouverture). */
export async function prechargerProfil(userId: string): Promise<void> {
  const p = await chargerProfilComplet(userId);
  if (!p.erreur) memoireProfil.set(userId, p.data);
}

// Le résumé de Paramètres : profil, sports cochés et statut Strava, lus une fois à l'ouverture. userId vient toujours de la session.
export function useResumeParametres(): { resume: ResumeParametres; chargement: boolean; erreurProfil: string; erreurConnexions: string } {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const { choisis } = useSportsChoisis();
  const [ligne, setLigne] = useState<LigneProfil | null>(userId ? (memoireProfil.get(userId) ?? null) : null);
  const [strava, setStrava] = useState<ConnexionStrava | null>(null);
  const [chargement, setChargement] = useState(!(userId && memoireProfil.has(userId)));
  // Une lecture qui échoue ne doit pas passer pour « rien d'enregistré » : on garde l'erreur de chacune
  const [erreurProfil, setErreurProfil] = useState('');
  const [erreurConnexions, setErreurConnexions] = useState('');

  // Relu à chaque retour sur l'écran : une modification faite dans une section se voit tout de suite sur sa tuile.
  // Les valeurs déjà affichées restent pendant la relecture (pas de clignotement) ; seul le premier chargement montre « Chargement… ».
  useFocusEffect(
    useCallback(() => {
      let annule = false;
      (async () => {
        if (userId) {
          const [p, c] = await Promise.all([chargerProfilComplet(userId), chargerConnexions(userId)]);
          if (annule) return;
          setLigne(p.data);
          if (!p.erreur) memoireProfil.set(userId, p.data);
          setStrava(c.data?.strava ?? null);
          setErreurProfil(p.erreur);
          setErreurConnexions(c.erreur);
        }
        if (!annule) setChargement(false);
      })();
      return () => {
        annule = true;
      };
    }, [userId]),
  );

  const resume = useMemo(
    () => resumeParametres({ ligne, nbSports: choisis?.length ?? 0, nomsSports: (choisis ?? []).map((c) => SPORTS[c as CleSport]?.court ?? c), strava }),
    [ligne, choisis, strava],
  );
  return { resume, chargement, erreurProfil, erreurConnexions };
}
