import * as SecureStore from 'expo-secure-store';
import { useEffect, useSyncExternalStore } from 'react';

// Le réglage « Cardio Bluetooth » de l'enregistreur de muscu (dans les réglages de la séance) : gardé sur le téléphone, pour toutes les séances.
// Éteint par défaut. Rien de secret : un simple oui / non.
const CLE = 'rush-cardio-muscu';
let actif = false;
let charge = false;
const ecouteurs = new Set<() => void>();
const abonner = (f: () => void) => {
  ecouteurs.add(f);
  return () => {
    ecouteurs.delete(f);
  };
};

async function charger() {
  if (charge) return;
  charge = true;
  try {
    actif = (await SecureStore.getItemAsync(CLE)) === '1';
  } catch {
    actif = false;
  }
  ecouteurs.forEach((f) => f());
}

export function useCardioMuscu(): boolean {
  useEffect(() => {
    void charger();
  }, []);
  return useSyncExternalStore(abonner, () => actif, () => actif);
}

export function reglerCardioMuscu(v: boolean) {
  actif = v;
  charge = true;
  ecouteurs.forEach((f) => f());
  SecureStore.setItemAsync(CLE, v ? '1' : '0').catch(() => {});
}
