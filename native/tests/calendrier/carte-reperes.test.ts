import test from 'node:test';
import assert from 'node:assert/strict';
import { cap, fleches, reperesKm, texteKm } from '../../src/data/calendrier/carte-reperes.ts';

// Une ligne droite vers l'est : 1 point tous les ~111 m (0,001° de longitude à l'équateur), 4 km au total
const ligne = Array.from({ length: 37 }, (_, i) => ({ latitude: 0, longitude: i * 0.001 }));

test('texteKm : une décimale sous 10 km, un entier au-delà', () => {
  assert.equal(texteKm(2500), '2,5 km');
  assert.equal(texteKm(18400), '18 km');
});

test('cap : est = 90°, nord = 0°, ouest = 270°', () => {
  assert.equal(Math.round(cap({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })), 90);
  assert.equal(Math.round(cap({ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 0 })), 0);
  assert.equal(Math.round(cap({ latitude: 0, longitude: 1 }, { latitude: 0, longitude: 0 })), 270);
});

test('reperesKm : trois repères au quart, à la moitié et aux trois quarts', () => {
  const r = reperesKm(ligne);
  assert.equal(r.length, 3);
  assert.deepEqual(r.map((x) => x.texte), ['1,0 km', '2,0 km', '3,0 km']);
  assert.ok(r[0].point.longitude < r[1].point.longitude && r[1].point.longitude < r[2].point.longitude);
});

test('reperesKm : les kilomètres écrits se calent sur la distance réelle de la sortie', () => {
  assert.deepEqual(reperesKm(ligne, 8).map((x) => x.texte), ['2,0 km', '4,0 km', '6,0 km']);
});

test('reperesKm : rien sur une trace de moins de 1 km ou vide', () => {
  assert.deepEqual(reperesKm([]), []);
  assert.deepEqual(reperesKm(ligne.slice(0, 5)), []);
});

test('fleches : espacées du pas demandé, dans le sens de la trace, limitées à la zone visible', () => {
  const zone = { latitude: 0, longitude: 0.018, latitudeDelta: 0.01, longitudeDelta: 0.04 };
  const f = fleches(ligne, zone, 500);
  assert.ok(f.length >= 6 && f.length <= 10);
  assert.ok(f.every((x) => Math.round(x.cap) === 90));
  const loin = fleches(ligne, { ...zone, longitude: 5 }, 500);
  assert.equal(loin.length, 0);
});

test('fleches : jamais plus que le maximum', () => {
  const zone = { latitude: 0, longitude: 0.018, latitudeDelta: 1, longitudeDelta: 1 };
  assert.equal(fleches(ligne, zone, 100, 5).length, 5);
});
