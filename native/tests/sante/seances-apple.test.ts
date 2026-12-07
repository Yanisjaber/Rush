import assert from 'node:assert/strict';
import test from 'node:test';
import { heureDuMur, lignesSeancesApple, sportDepuisApple, type EntrainementApple } from '../../src/data/sante/seances-apple.ts';

// Dates en heure locale du processus (comme tests/sante/apple-sante.test.ts) : on construit avec new Date(a, m, j, h, min).
const d = (j: number, h: number, min = 0) => new Date(2026, 10, j, h, min);
const e = (uuid: string, type: number, debut: Date, minutes: number, plus: Partial<EntrainementApple> = {}): EntrainementApple => ({
  uuid, type, debut, fin: new Date(debut.getTime() + minutes * 60_000), dureeSec: minutes * 60, distanceM: null, energieKcal: null, fcMoyenne: null, ...plus,
});

test('les types Apple deviennent les sports de Rush', () => {
  assert.equal(sportDepuisApple(37), 'Run');
  assert.equal(sportDepuisApple(13), 'Ride');
  assert.equal(sportDepuisApple(46), 'Swim');
  assert.equal(sportDepuisApple(50), 'WeightTraining');
  assert.equal(sportDepuisApple(3000), 'Other');
  assert.equal(sportDepuisApple(12345), null);
});

test('une course : ligne complète, heure du mur, distance en km', () => {
  const r = lignesSeancesApple([e('a1', 37, d(4, 7, 30), 45, { distanceM: 8123.4, fcMoyenne: 152.6, energieKcal: 512.2 })], []);
  assert.equal(r.lignes.length, 1);
  const l = r.lignes[0];
  assert.equal(l.client_id, 'apple-a1');
  assert.equal(l.source, 'apple_sante');
  assert.equal(l.sport, 'Run');
  assert.equal(l.name, 'Course à pied');
  assert.equal(l.start_date_local, '2026-11-04T07:30:00');
  assert.equal(l.moving_time, 2700);
  assert.equal(l.distance_km, 8.123);
  assert.equal(l.avg_heartrate, 153);
  assert.equal(l.calories, 512);
  assert.equal(l.has_heartrate, true);
  assert.ok(l.tss > 0);
});

test('trop court, sport inconnu, marche de trajet : ignorés', () => {
  const r = lignesSeancesApple([e('c', 37, d(4, 8), 2), e('i', 999, d(4, 9), 40), e('m', 52, d(4, 10), 10), e('m2', 52, d(4, 11), 45)], []);
  assert.deepEqual(r.lignes.map((l) => l.client_id), ['apple-m2']);
  assert.equal(r.ignorees, 3);
});

test('la même sortie que Strava (heures qui se recouvrent) n\'est pas doublée', () => {
  const strava = { start_date_local: '2026-11-04T07:31:00+00:00', elapsed_time: 2650, moving_time: 2600 };
  const r = lignesSeancesApple([e('a1', 37, d(4, 7, 30), 45), e('a2', 13, d(5, 18), 60)], [strava]);
  assert.deepEqual(r.lignes.map((l) => l.client_id), ['apple-a2']);
  assert.equal(r.doublons, 1);
});

test('une séance voisine mais distincte (le soir) est gardée', () => {
  const matin = { start_date_local: '2026-11-04T07:00:00+00:00', elapsed_time: 3600, moving_time: 3600 };
  const r = lignesSeancesApple([e('s', 37, d(4, 19), 40)], [matin]);
  assert.equal(r.lignes.length, 1);
});

test('relancer l\'import ne double rien', () => {
  const r = lignesSeancesApple([e('a1', 37, d(4, 7), 45)], [], new Set(['apple-a1']));
  assert.equal(r.lignes.length, 0);
  assert.equal(r.doublons, 1);
});

test('deux appareils qui enregistrent la même heure : une seule séance', () => {
  const r = lignesSeancesApple([e('montre', 37, d(4, 7), 45), e('iphone', 37, d(4, 7, 2), 43)], []);
  assert.equal(r.lignes.length, 1);
  assert.equal(r.lignes[0].client_id, 'apple-montre');
});

test('valeurs absurdes : la séance reste, la valeur part', () => {
  const [l] = lignesSeancesApple([e('x', 37, d(4, 7), 30, { distanceM: 9e9, fcMoyenne: 400, energieKcal: -5 })], []).lignes;
  assert.equal(l.distance_km, null);
  assert.equal(l.avg_heartrate, null);
  assert.equal(l.calories, null);
  assert.equal(l.has_heartrate, false);
});

test('heure du mur', () => {
  assert.equal(heureDuMur(d(4, 7, 5)), '2026-11-04T07:05:00');
});
