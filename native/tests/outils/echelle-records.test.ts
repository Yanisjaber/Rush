import test from 'node:test';
import assert from 'node:assert/strict';
import { echelleRecadree } from '../../src/data/outils/echelle-records.ts';

test('echelleRecadree : encadre les valeurs avec des repères ronds, sans partir de zéro quand ce n\'est pas utile', () => {
  const e = echelleRecadree([329, 245, 215, 191, 175, 150, 520, 380, 320, 259, 215, 185]);
  assert.ok(e);
  assert.ok(e.min <= 150 && e.max >= 520);
  assert.ok(e.reperes.length >= 2 && e.reperes.length <= 5);
  assert.ok(e.reperes.every((r) => r % 50 === 0 || r % 100 === 0));
});

test('echelleRecadree : une plage serrée garde un axe lisible', () => {
  const e = echelleRecadree([191, 195]);
  assert.ok(e && e.max - e.min >= 10 && e.min <= 191 && e.max >= 195);
});

test('echelleRecadree : rien sans valeur, jamais de borne négative', () => {
  assert.equal(echelleRecadree([]), null);
  assert.ok((echelleRecadree([3, 8]) as { min: number }).min >= 0);
});
