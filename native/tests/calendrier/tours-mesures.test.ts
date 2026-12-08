import assert from 'node:assert/strict';
import test from 'node:test';
import { indiceZone, mesuresParTour } from '../../src/data/calendrier/tours-mesures.ts';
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

test('mesures par tour : la moyenne de Strava est reprise telle quelle, le maxi vient des points du tour (indices)', () => {
  const brut = { temps: [0, 1, 2, 3, 4, 5], watts: [100, 200, 300, 50, 60, 70] };
  const t1 = { ...tour(1, 3), average_watts: 215, start_index: 0, end_index: 2 };
  const t2 = { ...tour(2, 3), average_watts: 60, start_index: 3, end_index: 5 };
  const r = mesuresParTour([t1, t2], brut, 'watts');
  assert.equal(r[0]?.moy, 215);
  assert.equal(r[0]?.max, 300);
  assert.equal(r[1]?.moy, 60);
  assert.equal(r[1]?.min, 50);
});

test('mesures par tour : le cœur de Strava (moyenne et maxi) passe avant nos calculs', () => {
  const brut = { temps: [0, 1, 2], fc: [100, 110, 120] };
  const r = mesuresParTour([{ ...tour(1, 3), average_heartrate: 111, max_heartrate: 125, start_index: 0, end_index: 2 }], brut, 'fc');
  assert.equal(r[0]?.moy, 111);
  assert.equal(r[0]?.max, 125);
});

test('indice de zone : la zone d\'une valeur selon les seuils de début des zones 2, 3…', () => {
  const seuils = [150, 170, 180, 192];
  assert.equal(indiceZone(100, seuils), 0);
  assert.equal(indiceZone(150, seuils), 1);
  assert.equal(indiceZone(175, seuils), 2);
  assert.equal(indiceZone(200, seuils), 4);
  assert.equal(indiceZone(120, []), 0);
});
