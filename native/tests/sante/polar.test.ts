import assert from 'node:assert/strict';
import test from 'node:test';
import { dureeIso, lignesSeancesPolar, sportDepuisPolar, type ExercicePolar } from '../../../supabase/functions/_shared/polar.ts';

const ex = (id: string, debut: string, duree: string, plus: Partial<ExercicePolar> = {}): ExercicePolar => ({ id, start_time: debut, duration: duree, sport: 'RUNNING', ...plus });

test('durée ISO 8601', () => {
  assert.equal(dureeIso('PT1H5M30S'), 3930);
  assert.equal(dureeIso('PT45M'), 2700);
  assert.equal(dureeIso('PT30.5S'), 31);
  assert.equal(dureeIso('n\'importe quoi'), null);
  assert.equal(dureeIso('PT'), null);
});

test('les sports Polar deviennent les sports de Rush', () => {
  assert.equal(sportDepuisPolar('RUNNING', 'TRAIL_RUNNING')?.type, 'TrailRun');
  assert.equal(sportDepuisPolar('RUNNING', 'RUNNING')?.type, 'Run');
  assert.equal(sportDepuisPolar('CYCLING', 'ROAD_BIKING')?.type, 'Ride');
  assert.equal(sportDepuisPolar('CYCLING', 'INDOOR_CYCLING')?.type, 'VirtualRide');
  assert.equal(sportDepuisPolar('SWIMMING', 'POOL_SWIMMING')?.type, 'Swim');
  assert.equal(sportDepuisPolar('STRENGTH_TRAINING', null)?.type, 'WeightTraining');
  assert.equal(sportDepuisPolar('OTHER', 'WATERSPORTS_WATERSKI')?.type, 'Workout');
  assert.equal(sportDepuisPolar('QUELQUECHOSE', null), null);
});

test('un exercice : ligne complète', () => {
  const r = lignesSeancesPolar([ex('A1', '2026-12-01T07:30:00', 'PT45M', { distance: 8123.4, calories: 512, heart_rate: { average: 152.6, maximum: 181 } })], []);
  assert.equal(r.lignes.length, 1);
  const l = r.lignes[0];
  assert.equal(l.client_id, 'polar-A1');
  assert.equal(l.source, 'polar');
  assert.equal(l.sport, 'Run');
  assert.equal(l.start_date_local, '2026-12-01T07:30:00');
  assert.equal(l.moving_time, 2700);
  assert.equal(l.distance_km, 8.123);
  assert.equal(l.avg_heartrate, 153);
  assert.equal(l.max_heartrate, 181);
  assert.equal(l.calories, 512);
  assert.ok(l.tss > 0);
});

test('trop court, identifiant bizarre, sport inconnu : ignorés', () => {
  const r = lignesSeancesPolar([ex('c', '2026-12-01T07:00:00', 'PT2M'), ex('../x', '2026-12-01T08:00:00', 'PT40M'), ex('i', '2026-12-01T09:00:00', 'PT40M', { sport: 'ZZZ' })], []);
  assert.equal(r.lignes.length, 0);
  assert.equal(r.ignorees, 3);
});

test('même sortie que Strava ou Apple : pas doublée ; relance : pas doublée', () => {
  const strava = { start_date_local: '2026-12-01T07:31:00+00:00', elapsed_time: 2650, moving_time: 2600 };
  const r = lignesSeancesPolar([ex('A1', '2026-12-01T07:30:00', 'PT45M'), ex('A2', '2026-12-02T18:00:00', 'PT30M')], [strava], new Set(['polar-A2']));
  assert.equal(r.lignes.length, 0);
  assert.equal(r.doublons, 2);
});

test('séance du soir gardée à côté d\'une séance du matin', () => {
  const matin = { start_date_local: '2026-12-01T07:00:00+00:00', elapsed_time: 3600, moving_time: 3600 };
  assert.equal(lignesSeancesPolar([ex('S', '2026-12-01T19:00:00', 'PT40M')], [matin]).lignes.length, 1);
});
