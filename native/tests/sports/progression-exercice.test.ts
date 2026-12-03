import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bilanExercice } from '../../src/data/sports/progression-exercice.ts';
import type { SerieForce } from '../../src/data/types.ts';

let n = 0;
const s = (date: string, activity_id: string | null, reps: number, weight_kg: number, cle = 'militaire'): SerieForce => ({
  id: `s${++n}`, activity_id, date, exercise_key: cle, exercise_name: 'Développé militaire', muscle_group: 'epaules', position: 1, set_no: 1, reps, weight_kg,
});

const AUJOURDHUI = [s('2026-02-10', 'a2', 12, 30), s('2026-02-10', 'a2', 9, 35), s('2026-02-10', 'a2', 8, 35)];

test('bilanExercice : volume, répétitions, charge max et meilleure série', () => {
  const b = bilanExercice(AUJOURDHUI, [], 'militaire', 'a2', '2026-02-10');
  assert.equal(b.series, 3);
  assert.equal(b.reps, 29);
  assert.equal(b.volume, 955); // 360 + 315 + 280
  assert.equal(b.chargeMax, 35);
  assert.equal(b.indexMeilleure, 1); // 35 kg × 9 : 45,5 kg de 1RM estimé
  assert.equal(Math.round(b.rm), 46);
});

test('bilanExercice : à la toute première fois, ni écart ni record', () => {
  const b = bilanExercice(AUJOURDHUI, AUJOURDHUI, 'militaire', 'a2', '2026-02-10');
  assert.equal(b.ecartCharge, null);
  assert.equal(b.derniereIso, null);
  assert.equal(b.record, false);
});

test('bilanExercice : écart de charge avec la dernière séance, et record battu', () => {
  const histo = [s('2026-01-20', 'a0', 8, 25), s('2026-02-03', 'a1', 8, 30), s('2026-02-03', 'a1', 6, 30)];
  const b = bilanExercice(AUJOURDHUI, [...histo, ...AUJOURDHUI], 'militaire', 'a2', '2026-02-10');
  assert.equal(b.ecartCharge, 5); // 35 aujourd'hui, 30 la dernière fois
  assert.equal(b.derniereIso, '2026-02-03');
  assert.equal(b.record, true); // 45,5 contre 38
  assert.equal(Math.round(b.ancienRm ?? 0), 38);
});

test('bilanExercice : pas de record quand on ne fait pas mieux, écart négatif possible', () => {
  const histo = [s('2026-02-03', 'a1', 5, 50)]; // 58 de 1RM estimé
  const b = bilanExercice(AUJOURDHUI, histo, 'militaire', 'a2', '2026-02-10');
  assert.equal(b.record, false);
  assert.equal(b.ecartCharge, -15);
});

test('bilanExercice : les séances d\'après et les autres exercices sont ignorés', () => {
  const histo = [s('2026-03-01', 'a9', 5, 60), s('2026-02-03', 'a1', 5, 100, 'squat')];
  const b = bilanExercice(AUJOURDHUI, histo, 'militaire', 'a2', '2026-02-10');
  assert.equal(b.ecartCharge, null);
  assert.equal(b.record, false);
});

test('bilanExercice : au poids du corps, pas de 1RM ni de record', () => {
  const pompes = [s('2026-02-10', 'a2', 20, 0, 'pompes'), s('2026-02-10', 'a2', 15, 0, 'pompes')];
  const b = bilanExercice(pompes, [], 'pompes', 'a2', '2026-02-10');
  assert.equal(b.rm, 0);
  assert.equal(b.indexMeilleure, -1);
  assert.equal(b.volume, 0);
  assert.equal(b.record, false);
});
