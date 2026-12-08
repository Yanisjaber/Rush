import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ActiviteBilan } from '../../src/data/bilan/bilan.ts';
import { fenetre, fenetreAnnee, moisDuTrimestre, nomTrimestre, notesTrimestrielles, trimestreDe } from '../../src/data/bilan/niveau-trimestriel.ts';

const act = (iso: string, duree_min: number, extra: Partial<ActiviteBilan> = {}): ActiviteBilan => ({
  id: iso + duree_min + (extra.famille ?? ''),
  name: 'S',
  iso,
  sport: 'course',
  famille: 'course',
  duree_min,
  distance_km: 0,
  d_plus: 0,
  tss: 0,
  ...extra,
});
const maintenant = new Date(2026, 4, 15); // 15 mai 2026 = T2 2026

test('trimestreDe : trois mois du calendrier', () => {
  assert.equal(trimestreDe('2026-01-01'), '2026-T1');
  assert.equal(trimestreDe('2026-03-31'), '2026-T1');
  assert.equal(trimestreDe('2026-04-01'), '2026-T2');
  assert.equal(trimestreDe('2026-12-31'), '2026-T4');
});

test('la note combine heures, charge et records, le meilleur trimestre vaut 100', () => {
  // T1 : 10 h, 100 pts, un record (1re place). T2 : 5 h, 50 pts, aucun record.
  const records = [{ famille: 'course', cle: 'allure-300', dates: ['2026-01-15'] }];
  const [c] = notesTrimestrielles([act('2026-01-10', 600, { tss: 100 }), act('2026-04-10', 300, { tss: 50 })], maintenant, records);
  assert.equal(c.points[0].note, 100);
  assert.equal(c.points[0].records, 1);
  assert.equal(c.points[1].note, 33); // (50 % + 50 % + 0 %) / 3
  assert.equal(c.meilleur.trimestre, '2026-T1');
});

test('les séances des trois mois du même trimestre s\'additionnent', () => {
  const [c] = notesTrimestrielles([act('2026-01-10', 60, { tss: 40 }), act('2026-02-20', 60, { tss: 60 }), act('2026-03-25', 60, { tss: 10 }), act('2026-04-01', 60, { tss: 50 })], maintenant);
  assert.equal(c.points[0].heures, 3);
  assert.equal(c.points[0].charge, 110);
});

test('les 5 premiers d\'un record comptent : le 2e meilleur de T1 donne un petit coup de pouce à T1, même si le 1er est dans un trimestre plus récent', () => {
  const records = [{ famille: 'course', cle: 'allure-300', dates: ['2026-04-10', '2026-01-15'] }]; // 1er en T2 2026, 2e en T1 2026
  const [c] = notesTrimestrielles([act('2026-01-10', 60), act('2026-04-10', 60)], maintenant, records);
  const t1 = c.points.find((p) => p.trimestre === '2026-T1');
  const t2 = c.points.find((p) => p.trimestre === '2026-T2');
  assert.equal(t1?.records, 1);
  assert.equal(t1?.pointsRecords, 0.8);
  assert.equal(t2?.pointsRecords, 1);
  assert.ok((t1?.note ?? 0) > 0);
});


test('sans charge dans le sport, seuls les heures et les records comptent', () => {
  const records = [{ famille: 'course', cle: 'allure-300', dates: ['2026-01-15'] }];
  const [c] = notesTrimestrielles([act('2026-01-10', 600), act('2026-04-10', 300)], maintenant, records);
  assert.equal(c.points[0].note, 100);
  assert.equal(c.points[1].note, 25); // (50 % + 0 %) / 2
});

test('un trimestre sans séance vaut 0, sans trou, jusqu\'au trimestre en cours', () => {
  const [c] = notesTrimestrielles([act('2025-10-10', 600)], maintenant);
  assert.deepEqual(c.points.map((p) => p.trimestre), ['2025-T4', '2026-T1', '2026-T2']);
  assert.deepEqual(c.points.map((p) => p.note), [100, 0, 0]);
  assert.equal(c.points[2].enCours, true);
});

test('une courbe par sport, le plus pratiqué d\'abord, chacune avec son propre meilleur trimestre', () => {
  const g = notesTrimestrielles([act('2026-01-10', 600, { famille: 'velo' }), act('2026-01-12', 100), act('2026-04-10', 50)], maintenant);
  assert.deepEqual(g.map((c) => c.famille), ['velo', 'course']);
  assert.equal(g[1].meilleur.trimestre, '2026-T1');
});

test('une séance du futur ou sans durée ne compte pas', () => {
  assert.equal(notesTrimestrielles([act('2026-09-01', 600), act('2026-01-10', 0)], maintenant).length, 0);
});

test('à égalité, le premier trimestre en date est le meilleur', () => {
  const [c] = notesTrimestrielles([act('2026-01-10', 300), act('2026-04-10', 300)], maintenant);
  assert.equal(c.meilleur.trimestre, '2026-T1');
});

test('fenêtre : les 3 derniers trimestres gardent les notes de tout l\'historique', () => {
  const records = [{ famille: 'course', cle: 'allure-300', dates: ['2024-06-12'] }];
  const g = notesTrimestrielles([act('2024-06-10', 1200), act('2025-10-10', 300), act('2026-04-10', 600)], maintenant, records);
  const f = fenetre(g, 3, maintenant);
  assert.deepEqual(f.trimestres, ['2025-T4', '2026-T1', '2026-T2']);
  assert.deepEqual(f.courbes[0].points.map((p) => p.note), [13, 0, 25]); // 100 = T2 2024, hors fenêtre
  assert.equal(fenetre(g, null, maintenant).trimestres.length, 9); // de T2 2024 à T2 2026
});

test('« Autres » n\'a pas de courbe : ski, trek… n\'ont aucun rapport entre eux', () => {
  const g = notesTrimestrielles([act('2026-01-10', 600, { famille: 'autre' }), act('2026-01-12', 100)], maintenant);
  assert.deepEqual(g.map((c) => c.famille), ['course']);
});

test('noms', () => {
  assert.equal(nomTrimestre('2026-T1'), 'T1 2026');
  assert.equal(moisDuTrimestre('2026-T3'), 'juil. – sept.');
});

test('fenetreAnnee : les 4 trimestres d\'une année, la note reste celle de tout l\'historique, un sport sans séance cette année disparaît', () => {
  const maintenant = new Date(2026, 5, 15, 12);
  const courbes = notesTrimestrielles([act('2024-02-10', 600), act('2025-05-10', 300), act('2025-11-10', 300, { sport: 'velo', famille: 'velo' })], maintenant);
  const v = fenetreAnnee(courbes, 2025, maintenant);
  assert.deepEqual(v.trimestres, ['2025-T1', '2025-T2', '2025-T3', '2025-T4']);
  assert.equal(v.courbes.find((c) => c.famille === 'course')?.points.length, 4);
  assert.equal(v.courbes.find((c) => c.famille === 'velo')?.points.length, 1); // le vélo ne commence qu'au T4
  // La courbe arrive du trimestre d'avant et repart vers celui d'après (hors de l'année, pour le dessin)
  const course25 = v.courbes.find((c) => c.famille === 'course');
  assert.equal(course25?.avant?.trimestre, '2024-T4');
  assert.equal(course25?.apres?.trimestre, '2026-T1');
  assert.equal(fenetreAnnee(courbes, 2024, maintenant).courbes[0].avant, undefined); // rien avant la première séance
  assert.deepEqual(fenetreAnnee(courbes, 2026, maintenant).trimestres, ['2026-T1', '2026-T2']); // l\'année en cours s\'arrête au trimestre en cours
  assert.deepEqual(fenetreAnnee(courbes, 2020, maintenant).courbes, []);
});
