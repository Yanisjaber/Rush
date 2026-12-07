import assert from 'node:assert/strict';
import test from 'node:test';
import { decalageMinutes, heureLocale, lignesRecuperationWhoop, lignesSommeilWhoop } from '../../../supabase/functions/_shared/whoop.ts';

const nuit = (id: string, debut: string, fin: string, tz: string, extra: Record<string, unknown> = {}) => ({
  id, nap: false, score_state: 'SCORED', start: debut, end: fin, timezone_offset: tz,
  score: { stage_summary: { total_slow_wave_sleep_time_milli: 5_400_000, total_light_sleep_time_milli: 15_000_000, total_rem_sleep_time_milli: 6_000_000, total_awake_time_milli: 1_200_000 }, respiratory_rate: 15.234 },
  ...extra,
});

test('décalage horaire et heure locale', () => {
  assert.equal(decalageMinutes('-05:00'), -300);
  assert.equal(decalageMinutes('+01:30'), 90);
  assert.equal(decalageMinutes('n’importe quoi'), 0);
  assert.deepEqual(heureLocale('2026-12-02T06:05:00.000Z', '+01:00'), { jour: '2026-12-02', minutes: 7 * 60 + 5 });
  // 23 h 30 UTC du 1er = 00 h 30 le 2 à Paris
  assert.deepEqual(heureLocale('2026-12-01T23:30:00Z', '+01:00'), { jour: '2026-12-02', minutes: 30 });
  assert.equal(heureLocale('pas une date', '+01:00'), null);
});

test('une nuit : durées en minutes, coucher, lever, respiration, rattachée au jour du réveil', () => {
  const { lignes, jourParNuit } = lignesSommeilWhoop([nuit('n1', '2026-12-01T22:15:00Z', '2026-12-02T06:05:00Z', '+01:00')]);
  const v = (m: string) => lignes.find((x) => x.metric === m)?.value;
  assert.equal(v('sommeil_profond_min'), 90);
  assert.equal(v('sommeil_leger_min'), 250);
  assert.equal(v('sommeil_rem_min'), 100);
  assert.equal(v('sommeil_total_min'), 440);
  assert.equal(v('sommeil_eveil_min'), 20);
  assert.equal(v('sommeil_debut_min'), 23 * 60 + 15);
  assert.equal(v('sommeil_fin_min'), 7 * 60 + 5);
  assert.equal(v('resp_nuit'), 15.2);
  assert.ok(lignes.every((x) => x.date === '2026-12-02' && x.source === 'whoop'));
  assert.equal(jourParNuit.get('n1'), '2026-12-02');
});

test('siestes, nuits non notées et données absentes : ignorées ; deux nuits le même jour : la plus longue', () => {
  const longue = nuit('long', '2026-12-01T22:00:00Z', '2026-12-02T06:00:00Z', '+00:00');
  const courte = nuit('court', '2026-12-02T05:00:00Z', '2026-12-02T09:00:00Z', '+00:00', { score: { stage_summary: { total_light_sleep_time_milli: 3_600_000 } } });
  const { lignes, jourParNuit } = lignesSommeilWhoop([
    nuit('sieste', '2026-12-02T13:00:00Z', '2026-12-02T13:30:00Z', '+00:00', { nap: true }),
    nuit('attente', '2026-12-03T00:00:00Z', '2026-12-03T07:00:00Z', '+00:00', { score_state: 'PENDING_SCORE' }),
    nuit('vide', '2026-12-04T00:00:00Z', '2026-12-04T07:00:00Z', '+00:00', { score: { stage_summary: {} } }),
    courte, longue,
  ]);
  assert.equal(lignes.find((x) => x.metric === 'sommeil_total_min')?.value, 440);
  assert.deepEqual([...jourParNuit.keys()], ['long']);
  assert.deepEqual(lignesSommeilWhoop('n’importe quoi').lignes, []);
});

test('récupération : HRV RMSSD, FC de repos et SpO₂ au jour de la nuit liée', () => {
  const jours = new Map([['n1', '2026-12-02']]);
  const l = lignesRecuperationWhoop([
    { sleep_id: 'n1', score_state: 'SCORED', score: { hrv_rmssd_milli: 61.234, resting_heart_rate: 48.4, spo2_percentage: 96.55, recovery_score: 80 } },
    { sleep_id: 'inconnue', score_state: 'SCORED', score: { hrv_rmssd_milli: 50 } },
    { sleep_id: 'n1', score_state: 'PENDING_SCORE', score: { hrv_rmssd_milli: 50 } },
  ], jours);
  const v = (m: string) => l.find((x) => x.metric === m)?.value;
  assert.equal(v('hrv_nuit_ms'), 61.2);
  assert.equal(v('fc_repos_bpm'), 48);
  assert.equal(v('spo2_nuit'), 96.6);
  assert.equal(l.length, 3);
  assert.ok(l.every((x) => x.date === '2026-12-02'));
});

test('récupération : valeurs absurdes ou absentes ignorées', () => {
  const jours = new Map([['n1', '2026-12-02']]);
  assert.deepEqual(lignesRecuperationWhoop([{ sleep_id: 'n1', score_state: 'SCORED', score: { hrv_rmssd_milli: 9999, resting_heart_rate: null } }], jours), []);
});
