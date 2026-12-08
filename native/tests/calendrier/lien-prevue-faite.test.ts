import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relierPrevuesEtFaites, type PrevueAvecLien } from '../../src/data/calendrier/lien-prevue-faite.ts';
import type { Seance } from '../../src/data/types.ts';

const prevue = (id: string, date: string, sport: string, duration: number | null, extra: Partial<PrevueAvecLien> = {}): PrevueAvecLien =>
  ({ id, name: null, date, sport, duration, tss: null, category: 'entrainement', km: null, ...extra }) as PrevueAvecLien;
const faite = (id: string, jour: string, sport: string, minutes: number, km: number | null = null): Seance =>
  ({ id, name: null, sport, start_date_local: `${jour}T18:00:00+00:00`, moving_time: minutes * 60, distance_km: km }) as Seance;

test('lien : même jour et même famille de sport, relié tout seul', () => {
  const l = relierPrevuesEtFaites([prevue('p', '2026-11-07', 'Run', 65)], [faite('f', '2026-11-07', 'Run', 60)]);
  assert.equal(l.parPrevue.get('p'), 'f');
  assert.equal(l.parFaite.get('f'), 'p');
});

test('lien : pas le même jour ou pas le même sport, pas de lien', () => {
  const l = relierPrevuesEtFaites([prevue('p', '2026-11-07', 'Run', 60)], [faite('autreJour', '2026-11-08', 'Run', 60), faite('autreSport', '2026-11-07', 'Ride', 60)]);
  assert.equal(l.parPrevue.size, 0);
});

test('lien : le trail et la course à pied sont de la même famille', () => {
  const l = relierPrevuesEtFaites([prevue('p', '2026-11-07', 'Run', 60)], [faite('f', '2026-11-07', 'TrailRun', 58)]);
  assert.equal(l.parPrevue.get('p'), 'f');
});

test('lien : deux sorties le même jour, chaque prévue prend la plus proche en durée', () => {
  const prevues = [prevue('court', '2026-11-07', 'Run', 30), prevue('long', '2026-11-07', 'Run', 90)];
  const seances = [faite('f90', '2026-11-07', 'Run', 88), faite('f30', '2026-11-07', 'Run', 32)];
  const l = relierPrevuesEtFaites(prevues, seances);
  assert.equal(l.parPrevue.get('court'), 'f30');
  assert.equal(l.parPrevue.get('long'), 'f90');
});

test('lien : une séance faite ne sert qu\'à une seule prévue', () => {
  const l = relierPrevuesEtFaites([prevue('a', '2026-11-07', 'Run', 60), prevue('b', '2026-11-07', 'Run', 55)], [faite('f', '2026-11-07', 'Run', 58)]);
  assert.equal(l.parFaite.size, 1);
  assert.equal(l.parPrevue.size, 1);
});

test('lien : le choix à la main passe avant le rapprochement automatique', () => {
  const prevues = [prevue('p', '2026-11-07', 'Run', 60, { activite_liee_id: 'lointaine' })];
  const seances = [faite('proche', '2026-11-07', 'Run', 60), faite('lointaine', '2026-11-09', 'Run', 20)];
  const l = relierPrevuesEtFaites(prevues, seances);
  assert.equal(l.parPrevue.get('p'), 'lointaine');
  assert.equal(l.parFaite.has('proche'), false);
});

test('lien : « aucune » coupe le lien automatique', () => {
  const l = relierPrevuesEtFaites([prevue('p', '2026-11-07', 'Run', 60, { liee_aucune: true })], [faite('f', '2026-11-07', 'Run', 60)]);
  assert.equal(l.parPrevue.size, 0);
});

test('lien : un lien manuel vers une activité disparue est ignoré (retour au rapprochement automatique)', () => {
  const l = relierPrevuesEtFaites([prevue('p', '2026-11-07', 'Run', 60, { activite_liee_id: 'supprimee' })], [faite('f', '2026-11-07', 'Run', 60)]);
  assert.equal(l.parPrevue.get('p'), 'f');
});

test('lien : sans durée prévue, la distance départage', () => {
  const prevues = [prevue('p', '2026-11-07', 'Run', null, { km: 10 })];
  const l = relierPrevuesEtFaites(prevues, [faite('petit', '2026-11-07', 'Run', 40, 5), faite('juste', '2026-11-07', 'Run', 40, 9.8)]);
  assert.equal(l.parPrevue.get('p'), 'juste');
});
