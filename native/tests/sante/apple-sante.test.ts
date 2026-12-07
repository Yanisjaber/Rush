import assert from 'node:assert/strict';
import test from 'node:test';
import { fusionnerNuits, lignesDepuisApple, nuitsDepuisApple, nuitsDepuisSommeil, PHASE_SOMMEIL as P, type EchantillonSommeil } from '../../src/data/sante/apple-sante.ts';

// Les dates sont en heure locale du processus : on construit tout avec new Date(a, m, j, h, min), sans fuseau fixé.
const d = (j: number, h: number, min = 0) => new Date(2026, 10, j, h, min);
const s = (value: number, de: Date, a: Date): EchantillonSommeil => ({ value, startDate: de, endDate: a });

// Une nuit du 3 au 4 nov. : 23 h 00 → 7 h 00 (480 min dont 20 d'éveil)
const nuit = [
  s(P.leger, d(3, 23), d(4, 1)), //            120
  s(P.profond, d(4, 1), d(4, 2, 30)), //        90
  s(P.eveil, d(4, 2, 30), d(4, 2, 50)), //      20 d'éveil
  s(P.rem, d(4, 2, 50), d(4, 4)), //            70
  s(P.leger, d(4, 4), d(4, 7)), //             180
];

test('une nuit est rangée au jour du réveil, avec ses phases en minutes', () => {
  const n = nuitsDepuisSommeil(nuit);
  assert.equal(n.length, 1);
  assert.equal(n[0].date, '2026-11-04');
  assert.equal(n[0].profond, 90);
  assert.equal(n[0].rem, 70);
  assert.equal(n[0].leger, 300);
  assert.equal(n[0].eveil, 20);
  assert.equal(n[0].total, 460);
});

test('les morceaux « au lit » et les siestes courtes sont ignorés', () => {
  const sieste = [s(P.leger, d(4, 14), d(4, 15))]; // 1 h
  const auLit = [s(P.auLit, d(3, 22), d(4, 8))];
  const n = nuitsDepuisSommeil([...nuit, ...sieste, ...auLit]);
  assert.equal(n.length, 1);
  assert.equal(n[0].total, 460);
});

test('deux sources qui se recouvrent ne comptent pas double : la phase la plus précise gagne', () => {
  // L'iPhone dit « endormi » toute la nuit, la montre donne les phases
  const iphone = [s(P.endormiNonPrecise, d(3, 23), d(4, 7))];
  const n = nuitsDepuisSommeil([...iphone, ...nuit]);
  assert.equal(n.length, 1);
  assert.equal(n[0].profond, 90);
  assert.equal(n[0].rem, 70);
  // 460 de la montre ; les 20 min d'éveil de la montre (priorité plus basse que « endormi ») deviennent du sommeil non précisé
  assert.equal(Math.round(n[0].total + n[0].eveil), 480);
});

test('deux nuits, deux jours', () => {
  const nuit2 = nuit.map((e) => s(e.value, new Date(e.startDate.getTime() + 86_400_000), new Date(e.endDate.getTime() + 86_400_000)));
  const n = nuitsDepuisSommeil([...nuit, ...nuit2]);
  assert.deepEqual(n.map((x) => x.date), ['2026-11-04', '2026-11-05']);
});

test('les lignes écrites : sommeil, HRV et respiration de la nuit, FC de repos et poids du jour', () => {
  const lignes = lignesDepuisApple({
    sommeil: nuit,
    hrv: [
      { quantity: 40, startDate: d(4, 3) },
      { quantity: 60, startDate: d(4, 5) },
      { quantity: 999, startDate: d(4, 12) }, // en plein jour : hors de la nuit
    ],
    respiration: [{ quantity: 14.04, startDate: d(4, 3) }],
    spo2: [{ quantity: 0.968, startDate: d(4, 3) }],
    fcRepos: [{ quantity: 52.4, startDate: d(4, 9) }],
    poids: [{ quantity: 72.14, startDate: d(4, 8) }],
    masseGrasse: [{ quantity: 0.153, startDate: d(4, 8) }],
    vo2max: [{ quantity: 54.26, startDate: d(4, 18) }],
  });
  const v = (metric: string) => lignes.find((l) => l.metric === metric);
  assert.ok(lignes.every((l) => l.source === 'apple_sante' && l.date === '2026-11-04'));
  assert.equal(v('sommeil_total_min')?.value, 460);
  assert.equal(v('sommeil_profond_min')?.value, 90);
  assert.equal(v('sommeil_debut_min')?.value, 23 * 60);
  assert.equal(v('sommeil_fin_min')?.value, 7 * 60);
  assert.equal(v('hrv_nuit_ms')?.value, 50);
  assert.equal(v('resp_nuit')?.value, 14);
  assert.equal(v('spo2_nuit')?.value, 96.8);
  assert.equal(v('fc_repos_bpm')?.value, 52);
  assert.equal(v('poids_kg')?.value, 72.1);
  assert.equal(v('masse_grasse_pct')?.value, 15.3);
  assert.equal(v('vo2max_appareil')?.value, 54.3);
});

test('une valeur absurde est ignorée, rien de plus', () => {
  const lignes = lignesDepuisApple({ poids: [{ quantity: 700, startDate: d(4, 8) }], fcRepos: [{ quantity: 12, startDate: d(4, 9) }, { quantity: 55, startDate: d(5, 9) }] });
  assert.deepEqual(lignes.map((l) => [l.date, l.metric, l.value]), [['2026-11-05', 'fc_repos_bpm', 55]]);
});

test('les nuits Apple se lisent comme des nuits Garmin, et ne remplacent jamais une nuit Garmin', () => {
  const lignes = lignesDepuisApple({ sommeil: nuit, hrv: [{ quantity: 50, startDate: d(4, 3) }], fcRepos: [{ quantity: 52, startDate: d(4, 9) }] });
  const apple = nuitsDepuisApple(lignes);
  assert.equal(apple.length, 1);
  assert.equal(apple[0].date, '2026-11-04');
  assert.equal(apple[0].total_sec, 460 * 60);
  assert.equal(apple[0].deep_sec, 90 * 60);
  assert.equal(apple[0].bedtime, '2026-11-03 23:00');
  assert.equal(apple[0].wake_time, '2026-11-04 07:00');
  assert.equal(apple[0].hrv_avg, 50);
  assert.equal(apple[0].resting_heart_rate, 52);

  const garmin = { ...apple[0], date: '2026-11-04', total_sec: 1, hrv_avg: 70 };
  const fusion = fusionnerNuits([garmin], apple);
  assert.equal(fusion.length, 1);
  assert.equal(fusion[0].total_sec, 1);
  // Garmin a une HRV : celle d'Apple (SDNN) n'est pas mélangée dans la série
  const autreJour = { ...apple[0], date: '2026-11-05' };
  const f2 = fusionnerNuits([garmin], [autreJour]);
  assert.deepEqual(f2.map((n) => [n.date, n.hrv_avg]), [['2026-11-05', null], ['2026-11-04', 70]]);
  // Sans HRV Garmin, on garde celle d'Apple
  const f3 = fusionnerNuits([], [autreJour]);
  assert.equal(f3[0].hrv_avg, 50);
});

test('un coucher après minuit reste le même jour', () => {
  const tard = [s(P.leger, d(4, 1), d(4, 8))];
  const [n] = nuitsDepuisApple(lignesDepuisApple({ sommeil: tard }));
  assert.equal(n.bedtime, '2026-11-04 01:00');
});

test('sans données, rien à écrire', () => {
  assert.deepEqual(lignesDepuisApple({}), []);
  assert.deepEqual(nuitsDepuisSommeil([]), []);
});
