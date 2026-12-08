import test from 'node:test';
import assert from 'node:assert/strict';
import { ftpALaDate, pointWkg, poidsALaDate, suiviWkg } from '../../src/data/bilan/watts-kilo.ts';

const pesees = [
  { iso: '2026-01-10', kg: 66 },
  { iso: '2026-03-01', kg: 63 },
  { iso: '2026-06-01', kg: 60 },
];

test('poidsALaDate : la pesée la plus récente avant la date', () => {
  assert.equal(poidsALaDate(pesees, '2026-03-01'), 63);
  assert.equal(poidsALaDate(pesees, '2026-04-15'), 63);
  assert.equal(poidsALaDate(pesees, '2026-06-20'), 60);
});

test('poidsALaDate : avant toute pesée on prend la première d\'après, et trop loin on retombe sur la suivante ou le profil', () => {
  assert.equal(poidsALaDate(pesees, '2025-12-01'), 66);
  assert.equal(poidsALaDate(pesees, '2026-10-01'), 60); // plus de 60 jours après la dernière, rien après : on garde la dernière
  assert.equal(poidsALaDate([], '2026-03-01', 70), 70);
  assert.equal(poidsALaDate([], '2026-03-01'), null);
  assert.equal(poidsALaDate([{ iso: '2026-01-01', kg: 5 }], '2026-03-01', 999), null); // valeurs absurdes écartées
});

test('ftpALaDate : 95 % du meilleur 20 min des 90 derniers jours', () => {
  const e = [
    { iso: '2026-01-15', watts: 300 },
    { iso: '2026-03-10', watts: 280 },
    { iso: '2026-06-01', watts: 320 },
  ];
  assert.equal(ftpALaDate(e, '2026-03-20'), 285); // 300 × 0,95
  assert.equal(ftpALaDate(e, '2026-05-01'), 266); // le 15 janvier est trop vieux : 280 × 0,95
  assert.equal(ftpALaDate(e, '2026-12-31'), null); // plus rien dans les 90 jours
  assert.equal(ftpALaDate(e, '2026-01-01'), null); // aucun effort avant cette date
});

test('pointWkg : FTP ÷ poids de l\'époque', () => {
  const e = [{ iso: '2026-03-10', watts: 300 }];
  const p = pointWkg(e, pesees, '2026-03-20')!;
  assert.equal(p.ftp, 285);
  assert.equal(p.poids, 63);
  assert.equal(p.wkg, 4.52);
  assert.equal(pointWkg(e, pesees, '2026-12-01'), null);
});

test('suiviWkg : un point par mois, le poids qui baisse fait monter les W/kg à FTP égale', () => {
  const e = [
    { iso: '2026-01-20', watts: 300 },
    { iso: '2026-03-20', watts: 300 },
    { iso: '2026-06-10', watts: 300 },
  ];
  const s = suiviWkg(e, pesees, '2026-06-30');
  assert.equal(s[0].iso, '2026-01-31');
  assert.ok(s.length >= 5);
  const jan = s.find((x) => x.iso === '2026-01-31')!;
  const juin = s.find((x) => x.iso === '2026-06-30')!;
  assert.equal(jan.ftp, juin.ftp);
  assert.ok(juin.wkg > jan.wkg);
  assert.deepEqual(suiviWkg([], pesees, '2026-06-30'), []);
});
