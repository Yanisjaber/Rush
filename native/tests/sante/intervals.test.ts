import assert from 'node:assert/strict';
import test from 'node:test';
import { lignesBienEtreIntervals, lignesSeancesIntervals, sportDepuisIntervals } from '../../../supabase/functions/_shared/intervals.ts';

const sortie = (extra: Record<string, unknown> = {}) => ({
  id: 'i123', start_date_local: '2026-12-01T07:30:00', type: 'Run', name: 'Footing du matin', moving_time: 3000, elapsed_time: 3100,
  distance: 10_250, average_heartrate: 148.4, max_heartrate: 171, icu_training_load: 62.4, calories: 640, source: 'GARMIN_CONNECT', ...extra,
});

test('une sortie devient une ligne Rush (charge d’Intervals.icu, FC, distance en km)', () => {
  const r = lignesSeancesIntervals([sortie()], []);
  assert.equal(r.lignes.length, 1);
  assert.deepEqual(r.lignes[0], {
    client_id: 'intervals-i123', source: 'intervals', category: 'entrainement', name: 'Footing du matin', sport: 'Run',
    start_date_local: '2026-12-01T07:30:00', elapsed_time: 3100, moving_time: 3000, distance_km: 10.25,
    avg_heartrate: 148, max_heartrate: 171, calories: 640, has_heartrate: true, tss: 62,
  });
});

test('les activités venues de Strava (objet vide chez Intervals.icu) sont ignorées', () => {
  const r = lignesSeancesIntervals([sortie({ source: 'STRAVA' }), { id: 'i9', _note: 'strava' } as never], []);
  assert.equal(r.lignes.length, 0);
  assert.equal(r.ignorees, 2);
});

test('sport inconnu, trop court ou sans identifiant : ignoré', () => {
  const r = lignesSeancesIntervals([sortie({ type: 'Golf' }), sortie({ id: 'i2', elapsed_time: 60, moving_time: 60 }), sortie({ id: '' }), sortie({ id: 'a b' })], []);
  assert.equal(r.lignes.length, 0);
  assert.equal(r.ignorees, 4);
});

test('sans charge, estimation d’après la durée ; sans nom, le nom du sport', () => {
  const r = lignesSeancesIntervals([sortie({ icu_training_load: null, name: '  ' })], []);
  assert.equal(r.lignes[0].name, 'Course à pied');
  assert.ok(r.lignes[0].tss > 0);
});

test('la même sortie déjà vue (Strava, Apple Santé, Polar…) ou déjà importée n’est pas doublée', () => {
  const existantes = [{ start_date_local: '2026-12-01T07:31:00', elapsed_time: 3050, moving_time: 3000 }];
  assert.equal(lignesSeancesIntervals([sortie()], existantes).doublons, 1);
  assert.equal(lignesSeancesIntervals([sortie()], [], new Set(['intervals-i123'])).doublons, 1);
  // deux activités qui se chevauchent dans le même envoi : une seule
  const r = lignesSeancesIntervals([sortie(), sortie({ id: 'i124', start_date_local: '2026-12-01T07:40:00' })], []);
  assert.equal(r.lignes.length, 1);
  assert.equal(r.doublons, 1);
});

test('valeurs absurdes : on garde la sortie sans la valeur', () => {
  const l = lignesSeancesIntervals([sortie({ average_heartrate: 900, distance: -5, calories: 99_999 })], []).lignes[0];
  assert.equal(l.avg_heartrate, null);
  assert.equal(l.distance_km, null);
  assert.equal(l.calories, null);
  assert.equal(l.has_heartrate, false);
});

test('types Intervals.icu → sports de Rush', () => {
  assert.equal(sportDepuisIntervals('VirtualRun')?.type, 'Run');
  assert.equal(sportDepuisIntervals('WeightTraining')?.type, 'WeightTraining');
  assert.equal(sportDepuisIntervals('Golf'), null);
  assert.equal(sportDepuisIntervals(undefined), null);
});

test('bien-être : poids, FC de repos, HRV, sommeil, SpO₂, VO2max au jour de la ligne', () => {
  const l = lignesBienEtreIntervals([
    { id: '2026-12-01', weight: 72.46, restingHR: 48.2, hrv: 61.37, sleepSecs: 26_400, spO2: 96.55, vo2max: 55.04 },
    { id: 'pas-une-date', weight: 70 },
    { id: '2026-12-02', weight: 9000, restingHR: null, hrv: '', sleepSecs: 'x' },
  ]);
  const v = (m: string) => l.find((x) => x.metric === m)?.value;
  assert.equal(v('poids_kg'), 72.5);
  assert.equal(v('fc_repos_bpm'), 48);
  assert.equal(v('hrv_nuit_ms'), 61.4);
  assert.equal(v('sommeil_total_min'), 440);
  assert.equal(v('spo2_nuit'), 96.6);
  assert.equal(v('vo2max_appareil'), 55);
  assert.equal(l.length, 6);
  assert.ok(l.every((x) => x.date === '2026-12-01' && x.source === 'intervals'));
});
