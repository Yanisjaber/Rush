import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleFiltreMemoire, ecrireFiltre, filtreDepuisBase, lireFiltre } from '../../src/data/sports/filtre-memoire.ts';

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

test('lu en base : tableau vide = « Tous », rien ou illisible = null', () => {
  assert.deepEqual(filtreDepuisBase([], tous), []);
  assert.equal(filtreDepuisBase(null, tous), null);
  assert.equal(filtreDepuisBase(undefined, tous), null);
  assert.equal(filtreDepuisBase('course', tous), null);
  assert.equal(filtreDepuisBase({ 0: 'course' }, tous), null);
});

test('lu en base : sports valables gardés dans l’ordre, inconnus et doublons ignorés', () => {
  assert.deepEqual(filtreDepuisBase(['velo', 'course'], tous), ['velo', 'course']);
  assert.deepEqual(filtreDepuisBase(['course', 'zumba', 'course', 42, 'velo'], tous), ['course', 'velo']);
  assert.equal(filtreDepuisBase(['zumba', 7], tous), null);
});
