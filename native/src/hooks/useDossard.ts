import { useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { chargerDossard } from '@/data/acces/api';
import { formaterDossard } from '@/data/reglages/dossard';

// Le numéro de dossard du compte, formaté (« 0005 »), ou null tant qu'il charge ou s'il est illisible.
// Il ne change JAMAIS : il est gardé sur le téléphone (une clé par compte) et relu en quelques millisecondes au lancement, sans attendre le réseau ;
// le réseau ne sert qu'au tout premier affichage d'un compte. « Mon compte » le trouve donc déjà prêt à son ouverture.
const memoire = new Map<string, string>();
const cle = (userId: string) => `rush-dossard-${userId}`;

export function useDossard(userId: string | null | undefined): string | null {
  const [valeur, setValeur] = useState<string | null>(userId ? (memoire.get(userId) ?? null) : null);
  useEffect(() => {
    if (!userId) return setValeur(null);
    const connu = memoire.get(userId);
    if (connu) return setValeur(connu);
    let annule = false;
    const adopter = (f: string | null) => {
      if (!f) return;
      memoire.set(userId, f);
      if (!annule) setValeur(f);
    };
    // 1) la copie du téléphone (instantanée) ; 2) la base, si le téléphone ne l'a pas encore
    SecureStore.getItemAsync(cle(userId))
      .then((brut) => adopter(brut && /^\d{4,}$/.test(brut) ? brut : null))
      .catch(() => {})
      .then(async () => {
        if (memoire.has(userId)) return;
        const f = formaterDossard(await chargerDossard(userId));
        adopter(f);
        if (f) void SecureStore.setItemAsync(cle(userId), f).catch(() => {});
      })
      .catch(() => {});
    return () => {
      annule = true;
    };
  }, [userId]);
  return valeur;
}
