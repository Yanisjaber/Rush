import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choisirPeriode, lirePeriode, reinitialiserAnnee } from '../../src/stores/periode-bilan.ts';

// Le menu d'année du Bilan : le choix reste tant que l'app n'est pas fermée.
test('au départ : l\'année en cours (null), pas « Tout »', () => {
  assert.deepEqual(lirePeriode(), { annee: null, tout: false });
});

test('choisir une année puis « Tout » : « Tout » garde l\'année d\'avant, une année repasse « Tout » à faux', () => {
  choisirPeriode(2023);
  assert.deepEqual(lirePeriode(), { annee: 2023, tout: false });
  choisirPeriode('tout');
  assert.deepEqual(lirePeriode(), { annee: 2023, tout: true });
  choisirPeriode(2019);
  assert.deepEqual(lirePeriode(), { annee: 2019, tout: false });
});

test('reinitialiserAnnee : revient à l\'année en cours (le Nouvel An)', () => {
  choisirPeriode(2022);
  reinitialiserAnnee();
  assert.deepEqual(lirePeriode(), { annee: null, tout: false });
});
