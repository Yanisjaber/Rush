import assert from 'node:assert/strict';
import test from 'node:test';
import { mesuresParTour } from '../../src/data/calendrier/tours-mesures.ts';
import type { Tour } from '../../src/data/types.ts';

const tour = (index: number, elapsed: number): Tour => ({ index, name: '', elapsed_time: elapsed, moving_time: elapsed, distance: 100 });

test('mesures par tour : la moyenne, le mini et le maxi dans la fenêtre de chaque tour', () => {
  const brut = { temps: [0, 1, 2, 3, 4, 5], fc: [100, 110, 120, 140, 150, 160] };
  const r = mesuresParTour([tour(1, 3), tour(2, 3)], brut, 'fc');
  assert.deepEqual(r[0], { moy: 110, min: 100, max: 120 });
  assert.deepEqual(r[1], { moy: 150, min: 140, max: 160 });
});

test('mesures par tour : sans courbe, ou sans point valide, rien', () => {
  assert.deepEqual(mesuresParTour([tour(1, 3)], undefined, 'fc'), [null]);
  assert.deepEqual(mesuresParTour([tour(1, 3)], { temps: [0, 1], fc: [0, 0] }, 'fc'), [null]);
});

test('mesures par tour : la puissance accepte les zéros (pause de pédalage)', () => {
  const r = mesuresParTour([tour(1, 4)], { temps: [0, 1, 2, 3], watts: [0, 200, 200, 0] }, 'watts');
  assert.equal(r[0]?.moy, 100);
});
