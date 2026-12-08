import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargeDepuisMesures, chargeEstimeeSortie, formulaireSortieVide, refChargeDe, validerSortie } from '../../src/data/calendrier/ajouts.ts';

const AUJ = '2026-12-08';
const velo = (extra: Record<string, unknown> = {}) => ({ ...formulaireSortieVide(), type: 'Ride', heures: '1', minutes: '0', ...extra });

test('chargeDepuisMesures : vélo avec puissance → heures × (NP ÷ FTP)² × 100', () => {
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 60, np: 200 }, { ftp: 250 }), 64); // IF 0,8 → 0,64 × 100
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 264, np: 158 }, { ftp: 225 }), 217); // l'import du 26 déc. 2023 : 4,4 h, NP 158 W
});

test('chargeDepuisMesures : sans puissance, la FC moyenne ÷ le seuil cardio', () => {
  assert.equal(chargeDepuisMesures({ type: 'Run', dureeMin: 60, fcMoy: 150 }, { lthr: 170 }), 78); // (150 ÷ 170)² = 0,78
  // Un vélo sans watts ou sans FTP retombe sur le cardio
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 60, fcMoy: 150 }, { ftp: 250, lthr: 170 }), 78);
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 60, np: 200, fcMoy: 150 }, { lthr: 170 }), 78);
});

test("chargeDepuisMesures : la puissance ne compte qu'en vélo non électrique", () => {
  assert.equal(chargeDepuisMesures({ type: 'Run', dureeMin: 60, np: 300 }, { ftp: 250 }), null); // capteur de foulée en course : pas de TSS de puissance
  assert.equal(chargeDepuisMesures({ type: 'EBikeRide', dureeMin: 60, np: 200 }, { ftp: 250 }), null);
  assert.equal(chargeDepuisMesures({ type: 'VirtualRide', dureeMin: 60, np: 200 }, { ftp: 250 }), 64);
});

test('chargeDepuisMesures : une intensité de plus de 1,5 est écartée, rien à calculer → null', () => {
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 60, np: 400 }, { ftp: 250 }), null); // 1,6 : FTP absurde
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 60, np: 400, fcMoy: 150 }, { ftp: 250, lthr: 170 }), 78); // retombe sur le cardio
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 60, np: 200 }, null), null); // pas de profil
  assert.equal(chargeDepuisMesures({ type: 'Ride', dureeMin: 0, np: 200 }, { ftp: 250 }), null);
});

test('refChargeDe : le seuil cardio saisi, sinon 92 % de la FC max, sinon rien', () => {
  assert.deepEqual(refChargeDe({ ftp: 250, lthr: 170, hrMax: 190 }), { ftp: 250, lthr: 170 });
  assert.deepEqual(refChargeDe({ ftp: 250, hrMax: 190 }), { ftp: 250, lthr: 175 });
  assert.deepEqual(refChargeDe({}), { ftp: null, lthr: null });
  assert.deepEqual(refChargeDe(null), { ftp: null, lthr: null });
});

test('validerSortie : la charge vient de la puissance quand le profil la permet', () => {
  const r = validerSortie(velo({ np: '200' }), AUJ, AUJ, 'Vélo', null, { ftp: 250 });
  assert.ok(r.ok && r.ligne.tss === 64);
});

test("validerSortie : sans références, la charge reste estimée par l'effort (comportement d'avant)", () => {
  const r = validerSortie(velo({ np: '200' }), AUJ, AUJ, 'Vélo');
  assert.ok(r.ok && r.ligne.tss === 49); // 1 h à l'effort 5
  const r2 = validerSortie(velo({ np: '200', rpe: 8 }), AUJ, AUJ, 'Vélo', null, {});
  assert.ok(r2.ok && r2.ligne.tss === 72); // 1 h à l'effort 8 : (0,45 + 0,4)² × 100 = 72,25
});

test('validerSortie : la charge tapée à la main passe avant tout', () => {
  const r = validerSortie(velo({ np: '200', tss: '120' }), AUJ, AUJ, 'Vélo', null, { ftp: 250 });
  assert.ok(r.ok && r.ligne.tss === 120);
});

test('validerSortie : en course, la charge vient du cardio (la puissance de foulée est ignorée)', () => {
  const r = validerSortie({ ...formulaireSortieVide(), type: 'Run', heures: '1', minutes: '0', fc: '150', np: '300' }, AUJ, AUJ, 'Course', null, { ftp: 250, lthr: 170 });
  assert.ok(r.ok && r.ligne.tss === 78);
});

test('chargeEstimeeSortie : exacte avec les références, estimée sans', () => {
  assert.equal(chargeEstimeeSortie({ heures: '1', minutes: '0', rpe: null, type: 'Ride', np: '200', fc: '' }, { ftp: 250 }), 64);
  assert.equal(chargeEstimeeSortie({ heures: '1', minutes: '0', rpe: null, type: 'Ride', np: '200', fc: '' }), 49);
  assert.equal(chargeEstimeeSortie({ heures: '1', minutes: '0', rpe: null }), 49); // l'ancien appel à trois champs marche toujours
  assert.equal(chargeEstimeeSortie({ heures: '0', minutes: '0', rpe: null }), null);
});
