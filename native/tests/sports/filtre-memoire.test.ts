import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleFiltreMemoire, ecrireFiltre, lireFiltre } from '../../src/data/sports/filtre-memoire.ts';

const tous = ['course', 'velo', 'natation', 'muscu', 'autre'];

test('écrire puis relire : on retrouve la même sélection', () => {
  assert.deepEqual(lireFiltre(ecrireFiltre(['velo', 'course']), tous), ['velo', 'course']);
  assert.deepEqual(lireFiltre(ecrireFiltre([]), tous), []);
});

test('rien d’enregistré = null (on part des sports choisis), chaîne vide = « Tous »', () => {
  assert.equal(lireFiltre(null, tous), null);
  assert.equal(lireFiltre(undefined, tous), null);
  assert.deepEqual(lireFiltre('', tous), []);
});

test('sports inconnus ou en double ignorés ; plus rien de valable = null', () => {
  assert.deepEqual(lireFiltre('course,zumba,course,velo', tous), ['course', 'velo']);
  assert.equal(lireFiltre('zumba', tous), null);
});

test('une clé par compte', () => {
  assert.notEqual(cleFiltreMemoire('a'), cleFiltreMemoire('b'));
});
