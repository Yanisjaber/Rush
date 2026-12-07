import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formaterDossard } from '../../src/data/reglages/dossard.ts';

test('le dossard s’affiche sur quatre chiffres', () => {
  assert.equal(formaterDossard(5), '0005');
  assert.equal(formaterDossard(1374), '1374');
  assert.equal(formaterDossard(12345), '12345');
});

test('un numéro illisible donne null (l’écran garde alors l’e-mail)', () => {
  for (const v of [null, undefined, 0, -3, 2.5, '5', NaN]) assert.equal(formaterDossard(v), null);
});
