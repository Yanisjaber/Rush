import assert from 'node:assert/strict';
import { test } from 'node:test';
import { infoPastille, musclesDeLaSeance } from '../../src/data/sports/muscles-seance.ts';
import type { SerieForce } from '../../src/data/types.ts';

const serie = (exercise_key: string, exercise_name: string, muscle_group: string, n = 1): SerieForce => ({
  id: `${exercise_key}-${n}`, activity_id: 'a', date: '2026-02-10', exercise_key, exercise_name, muscle_group, position: 1, set_no: n, reps: 10, weight_kg: 20,
});

test('musclesDeLaSeance : pas de série, pas de muscle', () => {
  assert.deepEqual(musclesDeLaSeance([]), {});
});

test('musclesDeLaSeance : le muscle le plus sollicité est à fond, les autres à proportion, les non touchés absents', () => {
  const r = musclesDeLaSeance([serie('x', 'Développé militaire', 'epaules', 1), serie('x', 'Développé militaire', 'epaules', 2), serie('y', 'Élévations latérales', 'epaules', 1)]);
  assert.ok(r.deltoids, 'les deltoïdes sont travaillés');
  assert.equal(r.deltoids.pct, 130);
  for (const m of Object.values(r)) assert.ok(m.pct > 0 && m.pct <= 130, `${m.slug} : ${m.pct}`);
  assert.equal(r.quadriceps, undefined);
});

test('musclesDeLaSeance : les séries sans répétition ou sans groupe valide sont ignorées', () => {
  const vide = { ...serie('z', 'Rien', 'epaules'), reps: 0 };
  const inconnu = serie('w', 'Truc', 'nimporte-quoi');
  assert.deepEqual(musclesDeLaSeance([vide, inconnu]), {});
});

test('infoPastille : le muscle le plus travaillé vaut 100 %, un muscle absent n\'a pas de pastille', () => {
  const r = musclesDeLaSeance([serie('x', 'Développé militaire', 'epaules', 1), serie('x', 'Développé militaire', 'epaules', 2), serie('y', 'Élévations latérales', 'epaules', 1)]);
  const i = infoPastille(r, 'deltoids');
  assert.equal(i?.pourcent, 100);
  assert.equal(i?.nom, 'Deltoïdes');
  assert.equal(i?.series, 3);
  assert.equal(infoPastille(r, 'quadriceps'), null);
});
