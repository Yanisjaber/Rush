import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seancesExercice } from '../../src/data/sports/historique-exercice.ts';
import type { SerieForce } from '../../src/data/types.ts';

let n = 0;
const s = (date: string, activity_id: string | null, set_no: number, reps: number, weight_kg: number, cle = 'militaire'): SerieForce => ({
  id: `s${++n}`, activity_id, date, exercise_key: cle, exercise_name: 'Développé militaire', muscle_group: 'epaules', position: 1, set_no, reps, weight_kg,
});

test('seancesExercice : une entrée par séance, de la plus ancienne à la plus récente, séries dans l\'ordre', () => {
  const r = seancesExercice([s('2026-02-10', 'a2', 2, 9, 35), s('2026-02-10', 'a2', 1, 12, 30), s('2026-02-03', 'a1', 1, 8, 30)], 'militaire');
  assert.deepEqual(r.map((x) => x.iso), ['2026-02-03', '2026-02-10']);
  assert.deepEqual(r[1].series, [{ reps: 12, poids: 30 }, { reps: 9, poids: 35 }]);
  assert.equal(r[1].volume, 675); // 360 + 315
  assert.equal(r[1].chargeMax, 35);
});

test('seancesExercice : écart de charge avec la séance d\'avant, null à la première', () => {
  const r = seancesExercice([s('2026-02-03', 'a1', 1, 8, 30), s('2026-02-10', 'a2', 1, 9, 35), s('2026-02-17', 'a3', 1, 8, 32.5)], 'militaire');
  assert.deepEqual(r.map((x) => x.ecart), [null, 5, -2.5]);
});

test('seancesExercice : le record, c\'est un 1RM qui bat tout ce qui précédait (jamais la première séance)', () => {
  const r = seancesExercice([s('2026-01-27', 'a0', 1, 8, 30), s('2026-02-03', 'a1', 1, 8, 30), s('2026-02-10', 'a2', 1, 9, 35), s('2026-02-17', 'a3', 1, 5, 30)], 'militaire');
  assert.deepEqual(r.map((x) => x.record), [false, false, true, false]);
  assert.equal(Math.round(r[2].rm), 46);
});

test('seancesExercice : ignore les autres exercices et les séries sans charge', () => {
  const r = seancesExercice([s('2026-02-10', 'a2', 1, 20, 0), s('2026-02-10', 'a2', 1, 5, 100, 'squat')], 'militaire');
  assert.deepEqual(r, []);
});
