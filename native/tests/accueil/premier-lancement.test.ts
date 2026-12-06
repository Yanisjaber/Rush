import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pasPremierLancement } from '../../src/data/accueil/premier-lancement.ts';

test('sports cochés : 1 pas sur 2 déjà fait', () => {
  assert.deepEqual(pasPremierLancement(['course', 'velo']), { sportsFaits: true, faits: 1, total: 2 });
});

test('aucun sport (passé, pas encore lu ou absent) : 0 pas sur 2', () => {
  for (const v of [[], null, undefined]) assert.deepEqual(pasPremierLancement(v), { sportsFaits: false, faits: 0, total: 2 });
});
