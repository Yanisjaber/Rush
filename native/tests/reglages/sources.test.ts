import assert from 'node:assert/strict';
import { test } from 'node:test';
import { etatSource, resumeSources, SOURCES, sourcesTriees } from '../../src/data/connexions/sources.ts';

test('18 sources, identifiants uniques, Strava seule branchable', () => {
  assert.equal(SOURCES.length, 18);
  assert.equal(new Set(SOURCES.map((s) => s.id)).size, 18);
  assert.deepEqual(SOURCES.filter((s) => s.branchable).map((s) => s.id), ['strava']);
});

test("l'état : connectée, sinon disponible si le code existe, sinon bientôt", () => {
  const strava = SOURCES.find((s) => s.id === 'strava')!;
  const garmin = SOURCES.find((s) => s.id === 'garmin')!;
  assert.equal(etatSource(strava, new Set(['strava'])), 'connecte');
  assert.equal(etatSource(strava, new Set()), 'disponible');
  assert.equal(etatSource(garmin, new Set()), 'bientot');
  // une source non branchable ne devient « connectée » que si on le dit explicitement (données importées avant)
  assert.equal(etatSource(garmin, new Set(['garmin'])), 'connecte');
});

test('tri : connectées, disponibles, puis bientôt, ordre du catalogue conservé', () => {
  const sans = sourcesTriees(new Set()).map((x) => x.source.id);
  assert.equal(sans[0], 'strava'); // disponible, devant les « bientôt »
  assert.equal(sans[1], 'apple');
  const avec = sourcesTriees(new Set(['strava']));
  assert.equal(avec[0].etat, 'connecte');
  assert.equal(avec.length, 18);
});

test('le résumé écrit le pluriel et saute les zéros', () => {
  assert.equal(resumeSources(new Set(['strava'])), '1 connectée · 17 bientôt');
  assert.equal(resumeSources(new Set()), '1 disponible · 17 bientôt');
});
