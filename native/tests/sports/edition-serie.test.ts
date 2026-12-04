import test from 'node:test';
import assert from 'node:assert/strict';
import { brutDe, brutSuivante, lireNombre, lireRepos, prochainNumero, reposMesure, trierSeries, validerSerie } from '../../src/data/sports/edition-serie.ts';
import { chronoRepos } from '../../src/data/sports/repos.ts';
import type { SerieForce } from '../../src/data/types.ts';

const brut = (o: Partial<Record<'reps' | 'poids' | 'rir' | 'repos', string>> = {}) => ({ reps: '5', poids: '80', rir: '', repos: '', ...o });

test('lireNombre accepte la virgule et refuse le reste', () => {
  assert.equal(lireNombre('77,5'), 77.5);
  assert.equal(lireNombre(' 12 '), 12);
  assert.equal(lireNombre(''), null);
  assert.ok(Number.isNaN(lireNombre('abc')));
  assert.ok(Number.isNaN(lireNombre('-3')));
});

test('lireRepos comprend les secondes et les minutes:secondes', () => {
  assert.equal(lireRepos('90'), 90);
  assert.equal(lireRepos('1:30'), 90);
  assert.equal(lireRepos('0:45'), 45);
  assert.equal(lireRepos(''), null);
  assert.ok(Number.isNaN(lireRepos('1:75')));
  assert.ok(Number.isNaN(lireRepos('une minute')));
});

test('validerSerie accepte une série normale', () => {
  assert.deepEqual(validerSerie(brut({ rir: '2', repos: '1:30' })), { ok: true, reps: 5, weight_kg: 80, rir: 2, rest_s: 90 });
  assert.deepEqual(validerSerie(brut({ poids: '77,5' })), { ok: true, reps: 5, weight_kg: 77.5, rir: null, rest_s: null });
});

test('validerSerie : poids vide = poids du corps (0 kg), arrondi à une décimale', () => {
  assert.equal((validerSerie(brut({ poids: '' })) as { weight_kg: number }).weight_kg, 0);
  assert.equal((validerSerie(brut({ poids: '82,56' })) as { weight_kg: number }).weight_kg, 82.6);
});

test('validerSerie refuse ce que la base refuserait', () => {
  for (const b of [brut({ reps: '' }), brut({ reps: '5,5' }), brut({ reps: '1001' }), brut({ poids: '2001' }), brut({ poids: 'x' }), brut({ rir: '11' }), brut({ rir: '1,5' }), brut({ repos: '3601' }), brut({ repos: '61:00' })]) {
    const r = validerSerie(b);
    assert.equal(r.ok, false, JSON.stringify(b));
  }
});

test('brutDe réécrit une série en champs de saisie', () => {
  assert.deepEqual(brutDe({ reps: 5, weight_kg: 77.5, rir: 2, rest_s: 90 }), { reps: '5', poids: '77,5', rir: '2', repos: '90' });
  assert.deepEqual(brutDe({ reps: 8, weight_kg: 60 }), { reps: '8', poids: '60', rir: '', repos: '' });
});

test('brutSuivante repart de la dernière série, sans récupération (elle se mesure après)', () => {
  assert.deepEqual(brutSuivante([{ reps: 8, weight_kg: 60 }, { reps: 5, weight_kg: 80 }]), { reps: '5', poids: '80', rir: '', repos: '' });
  assert.deepEqual(brutSuivante([]), { reps: '', poids: '', rir: '', repos: '' });
});

test('reposMesure : secondes depuis la dernière validation, plafonné, null sans validation', () => {
  assert.equal(reposMesure(1000, 84_000), 83);
  assert.equal(reposMesure(null, 5000), null);
  assert.equal(reposMesure(undefined, 5000), null);
  assert.equal(reposMesure(0, 99_999_999), 3600);
  assert.equal(reposMesure(5000, 1000), 0);
});

test('prochainNumero suit le plus grand numéro et s\'arrête à 60', () => {
  assert.equal(prochainNumero([{ set_no: 1 }, { set_no: 3 }]), 4);
  assert.equal(prochainNumero([]), 1);
  assert.equal(prochainNumero([{ set_no: 60 }]), null);
});

test('trierSeries range par exercice, par numéro de série, puis par identifiant', () => {
  const s = (id: string, position: number, set_no: number) => ({ id, position, set_no }) as SerieForce;
  assert.deepEqual(trierSeries([s('c', 1, 1), s('b', 0, 2), s('a', 0, 1)]).map((x) => x.id), ['a', 'b', 'c']);
});

test('chronoRepos écrit minutes:secondes', () => {
  assert.equal(chronoRepos(0), '0:00');
  assert.equal(chronoRepos(83), '1:23');
  assert.equal(chronoRepos(600), '10:00');
});
