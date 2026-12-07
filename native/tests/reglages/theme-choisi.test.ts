import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireChoixTheme, schemaDe } from '../../src/data/reglages/theme-choisi.ts';

test('lireChoixTheme : seuls « sombre », « clair » et « auto » sont acceptés', () => {
  assert.equal(lireChoixTheme('sombre'), 'sombre');
  assert.equal(lireChoixTheme('clair'), 'clair');
  assert.equal(lireChoixTheme('auto'), 'auto');
  for (const v of [null, undefined, '', 'Auto', 'Clair', 'dark', 0, {}]) assert.equal(lireChoixTheme(v), null);
});

test('schemaDe : clair = light, sombre = dark, auto = unspecified (l\'appareil décide)', () => {
  assert.equal(schemaDe('clair'), 'light');
  assert.equal(schemaDe('sombre'), 'dark');
  assert.equal(schemaDe('auto'), 'unspecified');
});
