import assert from 'node:assert/strict';
import test from 'node:test';
import { heureLocale, lignesSeancesWahoo, sportDepuisWahoo } from '../../../supabase/functions/_shared/wahoo.ts';

const resume = (extra: Record<string, unknown> = {}) => ({
  ascent_accum: '320.5', calories_accum: '820', distance_accum: '42150.4', duration_active_accum: '5400.5', duration_total_accum: '5700',
  heart_rate_avg: '141.6', power_avg: '212.4', power_bike_tss_last: '78.3', time_zone: 'Europe/Paris', manual: false, ...extra,
});
const sortie = (extra: Record<string, unknown> = {}, r: Record<string, unknown> | null = resume()) => ({
  id: 9001, starts: '2026-12-01T06:30:00.000Z', minutes: 95, name: 'Sortie du matin', workout_type_id: 15, workout_summary: r, ...extra,
});

test('une sortie vélo devient une ligne Rush (chaînes converties, TSS de Wahoo, heure locale du fuseau)', () => {
  const r = lignesSeancesWahoo([sortie()], []);
  assert.equal(r.lignes.length, 1);
  assert.deepEqual(r.lignes[0], {
    client_id: 'wahoo-9001', source: 'wahoo', category: 'entrainement', name: 'Sortie du matin', sport: 'Ride',
    start_date_local: '2026-12-01T07:30:00', elapsed_time: 5700, moving_time: 5401, distance_km: 42.15, total_elevation_gain: 321,
    avg_heartrate: 142, avg_watts: 212, calories: 820, has_heartrate: true, tss: 78,
  });
});

test("l'heure locale suit le fuseau de Wahoo, sinon UTC", () => {
  assert.equal(heureLocale('2026-07-01T06:30:00.000Z', 'Europe/Paris'), '2026-07-01T08:30:00');
  assert.equal(heureLocale('2026-12-01T06:30:00.000Z', 'Pays/Inconnu'), '2026-12-01T06:30:00');
  assert.equal(heureLocale('2026-12-01T06:30:00.000Z', null), '2026-12-01T06:30:00');
  assert.equal(heureLocale('pas une date', 'Europe/Paris'), null);
});

test('sans TSS de Wahoo, la charge est estimée d’après la durée', () => {
  const r = lignesSeancesWahoo([sortie({}, resume({ power_bike_tss_last: null }))], []);
  assert.ok(r.lignes[0].tss > 0);
});

test('les sports sont reconnus, les autres ignorés', () => {
  assert.equal(sportDepuisWahoo(1)?.type, 'Run');
  assert.equal(sportDepuisWahoo(25)?.type, 'Swim');
  assert.equal(sportDepuisWahoo(61)?.type, 'VirtualRide');
  assert.equal(sportDepuisWahoo(46), null); // golf
  assert.equal(sportDepuisWahoo(null), null);
  const r = lignesSeancesWahoo([sortie({ workout_type_id: 46 })], []);
  assert.equal(r.lignes.length, 0);
  assert.equal(r.ignorees, 1);
});

test('séance planifiée (sans résumé), saisie à la main, trop courte ou sans identifiant propre : ignorée', () => {
  const r = lignesSeancesWahoo([
    sortie({ id: 1 }, null),
    sortie({ id: 2 }, resume({ manual: true })),
    sortie({ id: 3, minutes: 1 }, resume({ duration_total_accum: '60', duration_active_accum: '60' })),
    sortie({ id: '../x' }),
  ], []);
  assert.equal(r.lignes.length, 0);
  assert.equal(r.ignorees, 4);
});

test('une sortie déjà vue par Strava ou déjà importée n’est pas doublée', () => {
  const strava = [{ start_date_local: '2026-12-01T07:32:00', elapsed_time: 5600, moving_time: 5400 }];
  const a = lignesSeancesWahoo([sortie()], strava);
  assert.equal(a.lignes.length, 0);
  assert.equal(a.doublons, 1);
  const b = lignesSeancesWahoo([sortie()], [], new Set(['wahoo-9001']));
  assert.equal(b.doublons, 1);
});

test('des valeurs hors bornes sont ignorées sans casser la ligne', () => {
  const r = lignesSeancesWahoo([sortie({}, resume({ heart_rate_avg: '900', power_avg: '99999', distance_accum: '-5', calories_accum: 'abc' }))], []);
  assert.equal(r.lignes.length, 1);
  assert.equal(r.lignes[0].avg_heartrate, null);
  assert.equal(r.lignes[0].avg_watts, null);
  assert.equal(r.lignes[0].distance_km, null);
  assert.equal(r.lignes[0].calories, null);
  assert.equal(r.lignes[0].has_heartrate, false);
});
