import assert from 'node:assert/strict';
import { test } from 'node:test';
import { partsAnneau } from '../../src/data/outils/anneau.ts';

test('partsAnneau : aucune part sans sport', () => {
  assert.deepEqual(partsAnneau(0), []);
  assert.deepEqual(partsAnneau(Number.NaN), []);
});

test('partsAnneau : un sport = le cercle entier, sans vide', () => {
  assert.deepEqual(partsAnneau(1), [{ depart: -90, longueur: 360 }]);
});

test('partsAnneau : parts égales, un vide entre chacune, tour complet', () => {
  const p = partsAnneau(4, 8);
  assert.equal(p.length, 4);
  assert.ok(p.every((x) => x.longueur === 82));
  assert.equal(p[0].depart, -86);
  assert.equal(p[1].depart - p[0].depart, 90);
  // part + vide = tour complet
  assert.equal(p.reduce((s, x) => s + x.longueur + 8, 0), 360);
});
