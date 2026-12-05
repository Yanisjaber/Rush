import * as SecureStore from 'expo-secure-store';
import { useEffect, useSyncExternalStore } from 'react';

// Le repos visé propre à chaque exercice (« 3:00 pour le développé couché »), gardé sur le téléphone d'une séance à l'autre.
// Un exercice sans réglage prend le repos par défaut des réglages de la séance. Rien de secret ici.
const CLE = 'rush-repos-exercices';
let reglages: Record<string, number> = {};
let charge = false;
const ecouteurs = new Set<() => void>();
const prevenir = () => ecouteurs.forEach((f) => f());
const abonner = (f: () => void) => {
  ecouteurs.add(f);
  return () => { ecouteurs.delete(f); };
};

export async function chargerReposExercices() {
  if (charge) return;
  charge = true;
  try {
    const brut = await SecureStore.getItemAsync(CLE);
    const lu = brut ? (JSON.parse(brut) as unknown) : null;
    if (lu && typeof lu === 'object') {
      reglages = Object.fromEntries(Object.entries(lu as Record<string, unknown>).filter(([, v]) => typeof v === 'number' && v >= 15 && v <= 600)) as Record<string, number>;
      prevenir();
    }
  } catch {
    // on repart des réglages par défaut
  }
}

/** Règle (en secondes) ou efface (null) le repos visé d'un exercice. */
export function fixerRepos(cle: string, secondes: number | null) {
  const suite = { ...reglages };
  if (secondes == null) delete suite[cle];
  else suite[cle] = Math.min(600, Math.max(15, Math.round(secondes)));
  reglages = suite;
  prevenir();
  SecureStore.setItemAsync(CLE, JSON.stringify(suite)).catch(() => {});
}

/** Les repos propres aux exercices (cle de l'exercice → secondes). */
export function useReposExercices(): Record<string, number> {
  useEffect(() => { void chargerReposExercices(); }, []);
  return useSyncExternalStore(abonner, () => reglages, () => reglages);
}
