import assert from 'node:assert/strict';
import test from 'node:test';
import { lignesSommeilOura, lignesSpo2Oura, minutesLocales } from '../../../supabase/functions/_shared/oura.ts';

const nuit = (extra: Record<string, unknown> = {}) => ({
  id: 'n1', type: 'long_sleep', day: '2026-12-02', bedtime_start: '2026-12-01T23:15:00+01:00', bedtime_end: '2026-12-02T07:05:00+01:00',
  total_sleep_duration: 26_400, deep_sleep_duration: 5_400, light_sleep_duration: 15_000, rem_sleep_duration: 6_000, awake_time: 1_200,
  average_breath: 15.234, average_hrv: 61.4, lowest_heart_rate: 47.6, ...extra,
});

test("l'heure locale se lit telle qu'écrite", () => {
  assert.equal(minutesLocales('2026-12-01T23:15:00+01:00'), 23 * 60 + 15);
  assert.equal(minutesLocales('2026-12-02T07:05:00-05:00'), 7 * 60 + 5);
  assert.equal(minutesLocales('hier soir'), null);
  assert.equal(minutesLocales(undefined), null);
});

test('une nuit : durées en minutes, coucher, lever, respiration, HRV, FC de repos, au jour du réveil', () => {
  const l = lignesSommeilOura([nuit()]);
  const v = (m: string) => l.find((x) => x.metric === m)?.value;
  assert.equal(v('sommeil_total_min'), 440);
  assert.equal(v('sommeil_profond_min'), 90);
  assert.equal(v('sommeil_leger_min'), 250);
  assert.equal(v('sommeil_rem_min'), 100);
  assert.equal(v('sommeil_eveil_min'), 20);
  assert.equal(v('sommeil_debut_min'), 23 * 60 + 15);
  assert.equal(v('sommeil_fin_min'), 7 * 60 + 5);
  assert.equal(v('resp_nuit'), 15.2);
  assert.equal(v('hrv_nuit_ms'), 61.4);
  assert.equal(v('fc_repos_bpm'), 48);
  assert.ok(l.every((x) => x.date === '2026-12-02' && x.source === 'oura'));
});

test('siestes, repos, jour mal formé : ignorés ; deux nuits le même jour : la plus longue', () => {
  const l = lignesSommeilOura([
    nuit({ type: 'late_nap' }),
    nuit({ type: 'rest' }),
    nuit({ day: 'hier' }),
    nuit({ total_sleep_duration: 7_200, deep_sleep_duration: 1_800 }),
    nuit(),
  ]);
  assert.equal(l.filter((x) => x.metric === 'sommeil_total_min').length, 1);
  assert.equal(l.find((x) => x.metric === 'sommeil_total_min')?.value, 440);
  assert.deepEqual(lignesSommeilOura('n’importe quoi'), []);
});

test("sans total, on additionne les phases ; valeurs absurdes ou absentes ignorées", () => {
  const l = lignesSommeilOura([nuit({ total_sleep_duration: null, average_hrv: 9999, lowest_heart_rate: null, average_breath: undefined })]);
  assert.equal(l.find((x) => x.metric === 'sommeil_total_min')?.value, 440);
  assert.equal(l.find((x) => x.metric === 'hrv_nuit_ms'), undefined);
  assert.equal(l.find((x) => x.metric === 'fc_repos_bpm'), undefined);
  assert.equal(l.find((x) => x.metric === 'resp_nuit'), undefined);
});

test('SpO₂ moyenne de la nuit', () => {
  const l = lignesSpo2Oura([
    { day: '2026-12-02', spo2_percentage: { average: 96.55 } },
    { day: '2026-12-03', spo2_percentage: null },
    { day: '2026-12-04', spo2_percentage: { average: 12 } },
  ]);
  assert.deepEqual(l, [{ date: '2026-12-02', metric: 'spo2_nuit', value: 96.6, source: 'oura' }]);
});
