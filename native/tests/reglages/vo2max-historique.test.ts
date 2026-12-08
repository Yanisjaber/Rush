import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vo2maxAEnregistrer } from '../../src/data/reglages/vo2max-historique.ts';
import { valeurValide } from '../../src/data/sante/sante-catalogue.ts';

test('une VO2max qui change est à dater, une valeur inchangée non', () => {
  assert.deepEqual(vo2maxAEnregistrer({ vo2max_run: 52 }, { vo2max_run: 54.5 }), [{ metric: 'vo2max_course', valeur: 54.5 }]);
  assert.deepEqual(vo2maxAEnregistrer({ vo2max_run: 52, vo2max_bike: 48 }, { vo2max_run: 52, vo2max_bike: 48 }), []);
});

test('première saisie, saisie en texte avec virgule, les deux sports à la fois', () => {
  assert.deepEqual(vo2maxAEnregistrer({}, { vo2max_bike: '50,5' }), [{ metric: 'vo2max_velo', valeur: 50.5 }]);
  assert.deepEqual(vo2maxAEnregistrer(null, { vo2max_run: 55, vo2max_bike: 49 }).map((m) => m.metric), ['vo2max_course', 'vo2max_velo']);
});

test('une valeur effacée, absurde ou illisible n\'est jamais gardée', () => {
  assert.deepEqual(vo2maxAEnregistrer({ vo2max_run: 52 }, { vo2max_run: '' }), []);
  assert.deepEqual(vo2maxAEnregistrer({ vo2max_run: 52 }, {}), []);
  assert.deepEqual(vo2maxAEnregistrer({}, { vo2max_run: 5 }), []);
  assert.deepEqual(vo2maxAEnregistrer({}, { vo2max_run: 'abc' }), []);
});

test('le catalogue accepte ces deux mesures (et refuse une valeur hors plage)', () => {
  assert.equal(valeurValide('vo2max_course', 54.5), 54.5);
  assert.equal(valeurValide('vo2max_velo', 50), 50);
  assert.equal(valeurValide('vo2max_course', 120), null);
});
