import { useEffect, useState } from 'react';
import { chargerDossard } from '@/data/acces/api';
import { formaterDossard } from '@/data/reglages/dossard';

// Le numéro de dossard du compte, formaté (« 0005 »), ou null tant qu'il charge ou s'il est illisible. Il ne change jamais : lu une fois par compte et par ouverture de l'app.
const memoire = new Map<string, string>();

export function useDossard(userId: string | null | undefined): string | null {
  const [valeur, setValeur] = useState<string | null>(userId ? (memoire.get(userId) ?? null) : null);
  useEffect(() => {
    if (!userId) return setValeur(null);
    const connu = memoire.get(userId);
    if (connu) return setValeur(connu);
    let annule = false;
    void chargerDossard(userId).then((n) => {
      const f = formaterDossard(n);
      if (f) memoire.set(userId, f);
      if (!annule) setValeur(f);
    });
    return () => {
      annule = true;
    };
  }, [userId]);
  return valeur;
}
