import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIES, categoriesDe, correspond, etatSource, FAMILLES, nbFiltresActifs, SANS_FILTRE, SOURCES, sourcesParFamille, sourcesTriees } from '../../src/data/connexions/sources.ts';

test('identifiants uniques, seules Strava, Apple Santé, Polar, Wahoo, Intervals, Withings et Whoop sont branchables', () => {
  assert.ok(SOURCES.length >= 18);
  assert.equal(new Set(SOURCES.map((s) => s.id)).size, SOURCES.length);
  assert.equal(new Set(SOURCES.map((s) => s.nom)).size, SOURCES.length);
  assert.deepEqual(SOURCES.filter((s) => s.branchable).map((s) => s.id).sort(), ['apple', 'inter', 'polar', 'strava', 'wahoo', 'whoop', 'withings']);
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
  assert.equal(avec.length, SOURCES.length);
});

test('la recherche trouve par nom ou par donnée, sans accent ni majuscule', () => {
  const ids = (r: string) => sourcesTriees(new Set(), r).map((x) => x.source.id);
  assert.deepEqual(ids('GARMIN'), ['garmin']);
  assert.deepEqual(ids('  strav '), ['strava']);
  assert.deepEqual(ids('muscu'), ['hevy', 'strong', 'fitbod', 'jefit']);
  assert.deepEqual(ids('igps'), ['igpsport']);
  assert.ok(ids('sante').includes('apple'));
  assert.ok(ids('recuperation').includes('oura'));
  assert.equal(ids('').length, SOURCES.length);
  assert.equal(ids('zzzz').length, 0);
  assert.equal(correspond(SOURCES[0], ''), true);
});

test('chaque source est dans une seule famille', () => {
  const rangees = FAMILLES.flatMap((f) => f.ids);
  assert.equal(new Set(rangees).size, rangees.length, 'une source est dans deux familles');
  assert.deepEqual([...rangees].sort(), SOURCES.map((s) => s.id).sort());
});

test('par famille : Strava en tête de sa famille, les familles vides disparaissent', () => {
  const tout = sourcesParFamille(new Set(['strava']));
  assert.equal(tout[0].nom, 'Plateformes de sport');
  assert.equal(tout[0].items[0].source.id, 'strava');
  assert.equal(tout.reduce((n, f) => n + f.items.length, 0), SOURCES.length);
  const som = sourcesParFamille(new Set(), 'sommeil');
  assert.ok(som.length > 0 && som.length < tout.length);
  assert.ok(som.every((f) => f.items.length > 0));
  assert.deepEqual(sourcesParFamille(new Set(), 'zzzz'), []);
});

test('chaque source a au moins une catégorie, et seulement des catégories connues', () => {
  for (const s of SOURCES) {
    const c = categoriesDe(s.id);
    assert.ok(c.length > 0, `${s.id} sans catégorie`);
    assert.ok(c.every((k) => CATEGORIES.includes(k)), `${s.id} : catégorie inconnue`);
  }
});

test('le filtre par catégorie : une marque peut en avoir plusieurs, la recherche se combine avec', () => {
  const co = new Set(['strava']);
  const ids = (r: ReturnType<typeof sourcesParFamille>) => r.flatMap((f) => f.items.map((i) => i.source.id));
  // Garmin sort sous Natation, sous Muscu et sous Récupération, tout en restant rangé chez les montres
  for (const k of ['Natation', 'Muscu', 'Récupération'] as const) assert.ok(ids(sourcesParFamille(co, '', { categorie: k })).includes('garmin'), k);
  assert.ok(!ids(sourcesParFamille(co, '', { categorie: 'Nutrition' })).includes('garmin'));
  assert.deepEqual(sourcesParFamille(co, '', { categorie: 'Nutrition' }).map((f) => f.nom), ['Nutrition']);
  assert.deepEqual(sourcesParFamille(co, '', { categorie: 'Hybride' }).map((f) => f.nom).includes('Plateformes de sport'), true); // HYROX
  assert.deepEqual(ids(sourcesParFamille(co, 'finis', { categorie: 'Natation' })), ['finis']);
  assert.deepEqual(ids(sourcesParFamille(co, 'finis', { categorie: 'Muscu' })), []);
  assert.equal(sourcesParFamille(co, '', SANS_FILTRE).reduce((n, f) => n + f.items.length, 0), SOURCES.length);
  assert.equal(nbFiltresActifs(SANS_FILTRE), 0);
  assert.equal(nbFiltresActifs({ categorie: 'Natation' }), 1);
});

test('les marques qui se synchronisent vers Strava sont marquées, et jamais branchables en direct', () => {
  const via = SOURCES.filter((s) => s.viaStrava);
  assert.ok(via.some((s) => s.id === 'igpsport') && via.some((s) => s.id === 'bryton') && via.some((s) => s.id === 'coros'));
  assert.ok(via.every((s) => !s.branchable));
});
