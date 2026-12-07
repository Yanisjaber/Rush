import assert from 'node:assert/strict';
import test from 'node:test';
import { jourDansFuseau, lignesMesuresWithings, lignesSommeilWithings, minutesDansFuseau, signerWithings, valeurMesure } from '../../../supabase/functions/_shared/withings.ts';

test('value × 10^unit', () => {
  assert.equal(valeurMesure({ value: 7500, unit: -2 }), 75);
  assert.equal(valeurMesure({ value: 72400, unit: -3 }), 72.4);
});

test("le jour et l'heure dans le fuseau de la mesure", () => {
  // 1er déc. 23 h 30 UTC = 2 déc. 00 h 30 à Paris (UTC+1 l'hiver), mais encore le 1er à Londres
  const t = Date.UTC(2026, 11, 1, 23, 30) / 1000;
  assert.equal(jourDansFuseau(t, 'Europe/Paris'), '2026-12-02');
  assert.equal(jourDansFuseau(t, 'Europe/London'), '2026-12-01');
  assert.equal(jourDansFuseau(t, "N'importe/Quoi"), '2026-12-02'); // fuseau inconnu : Paris
  assert.equal(minutesDansFuseau(t, 'Europe/Paris'), 30);
});

test('poids, masse grasse et masse musculaire : une ligne par jour, la plus récente', () => {
  const t1 = Date.UTC(2026, 11, 1, 6, 0) / 1000;
  const t2 = Date.UTC(2026, 11, 1, 18, 0) / 1000;
  const l = lignesMesuresWithings([
    { grpid: 1, date: t1, category: 1, measures: [{ value: 72400, type: 1, unit: -3 }, { value: 152, type: 6, unit: -1 }] },
    { grpid: 2, date: t2, category: 1, measures: [{ value: 72800, type: 1, unit: -3 }, { value: 3300, type: 76, unit: -2 }] },
  ], 'Europe/Paris');
  const v = (m: string) => l.find((x) => x.metric === m)?.value;
  assert.equal(v('poids_kg'), 72.8);
  assert.equal(v('masse_grasse_pct'), 15.2);
  assert.equal(v('masse_musculaire_kg'), 33);
  assert.ok(l.every((x) => x.source === 'withings' && x.date === '2026-12-01'));
});

test('objectifs, types inconnus et valeurs absurdes : ignorés', () => {
  const t = Date.UTC(2026, 11, 1, 6, 0) / 1000;
  assert.deepEqual(lignesMesuresWithings([{ date: t, category: 2, measures: [{ value: 70000, type: 1, unit: -3 }] }]), []);
  assert.deepEqual(lignesMesuresWithings([{ date: t, category: 1, measures: [{ value: 5, type: 1, unit: 0 }, { value: 1, type: 999, unit: 0 }] }]), []);
  assert.deepEqual(lignesMesuresWithings("n'importe quoi"), []);
});

test('une nuit : durées en minutes, heures de coucher et de lever', () => {
  const debut = Date.UTC(2026, 11, 1, 22, 15) / 1000; // 23 h 15 à Paris
  const fin = Date.UTC(2026, 11, 2, 6, 5) / 1000; //     7 h 05 à Paris
  const l = lignesSommeilWithings([{ date: '2026-12-02', startdate: debut, enddate: fin, timezone: 'Europe/Paris', data: { deepsleepduration: 5400, lightsleepduration: 15000, remsleepduration: 6000, wakeupduration: 1200 } }]);
  const v = (m: string) => l.find((x) => x.metric === m)?.value;
  assert.equal(v('sommeil_profond_min'), 90);
  assert.equal(v('sommeil_leger_min'), 250);
  assert.equal(v('sommeil_rem_min'), 100);
  assert.equal(v('sommeil_total_min'), 440);
  assert.equal(v('sommeil_eveil_min'), 20);
  assert.equal(v('sommeil_debut_min'), 23 * 60 + 15);
  assert.equal(v('sommeil_fin_min'), 7 * 60 + 5);
  assert.ok(l.every((x) => x.date === '2026-12-02'));
});

test("sommeil : date invalide ou données absentes, rien d'écrit", () => {
  assert.deepEqual(lignesSommeilWithings([{ date: 'hier', data: { deepsleepduration: 100 } }, { date: '2026-12-02', data: {} }]), []);
});

test('la signature Withings est un HMAC-SHA256 hexadécimal stable', async () => {
  const s = await signerWithings(['getnonce', 'client', '1700000000'], 'secret');
  assert.match(s, /^[0-9a-f]{64}$/);
  assert.equal(s, await signerWithings(['getnonce', 'client', '1700000000'], 'secret'));
  assert.notEqual(s, await signerWithings(['getnonce', 'client', '1700000001'], 'secret'));
});
