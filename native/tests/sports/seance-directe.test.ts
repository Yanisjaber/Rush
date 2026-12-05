import test from 'node:test';
import assert from 'node:assert/strict';
import { chronoSeance, dureeSeance, etatExercice, isoLocal, ligneDemarrage, ligneFin, resumeSeance, serieProposee } from '../../src/data/sports/seance-directe.ts';

test('chronoSeance écrit minutes:secondes, puis heures au-delà d\'une heure', () => {
  assert.equal(chronoSeance(0), '0:00');
  assert.equal(chronoSeance(2535), '42:15');
  assert.equal(chronoSeance(3600), '1:00:00');
  assert.equal(chronoSeance(3735), '1:02:15');
  assert.equal(chronoSeance(-5), '0:00');
});

test('dureeSeance ne devient jamais négative', () => {
  assert.equal(dureeSeance(1000, 61_999), 60);
  assert.equal(dureeSeance(5000, 1000), 0);
});

test('resumeSeance compte les séries, le volume et les exercices', () => {
  const r = resumeSeance([
    { exercise_key: 'a', reps: 8, weight_kg: 60 },
    { exercise_key: 'a', reps: 5, weight_kg: 80 },
    { exercise_key: 'b', reps: 10, weight_kg: 0 },
  ]);
  assert.deepEqual(r, { series: 3, volume: 880, exercices: 2 });
  assert.deepEqual(resumeSeance([]), { series: 0, volume: 0, exercices: 0 });
});

test('serieProposee : la dernière de la séance, sinon la fin de la séance précédente, sinon 10 répétitions', () => {
  assert.deepEqual(serieProposee([{ reps: 8, weight_kg: 60 }, { reps: 5, weight_kg: 77.5 }]), { reps: '5', poids: '77,5', rir: '', repos: '' });
  const histo = [
    { date: '2026-11-20', set_no: 1, reps: 10, weight_kg: 50 },
    { date: '2026-12-01', set_no: 1, reps: 8, weight_kg: 60 },
    { date: '2026-12-01', set_no: 3, reps: 5, weight_kg: 80 },
    { date: '2026-12-01', set_no: 2, reps: 6, weight_kg: 70 },
  ];
  assert.deepEqual(serieProposee([], histo), { reps: '5', poids: '80', rir: '', repos: '' });
  assert.deepEqual(serieProposee([], []), { reps: '10', poids: '0', rir: '', repos: '' });
});

test('etatExercice : courant, fait (a des séries) ou vide', () => {
  const series = [{ exercise_key: 'a' }];
  assert.equal(etatExercice('b', 'b', series), 'courant');
  assert.equal(etatExercice('a', 'b', series), 'fait');
  assert.equal(etatExercice('c', 'b', series), 'vide');
});

test('isoLocal garde l\'heure locale', () => {
  assert.equal(isoLocal(new Date(2026, 11, 4, 9, 5, 7)), '2026-12-04T09:05:07');
});

test('ligneDemarrage : une séance de muscu manuelle d\'une minute', () => {
  const l = ligneDemarrage(new Date(2026, 11, 4, 18, 30, 0));
  assert.equal(l.sport, 'WeightTraining');
  assert.equal(l.source, 'manual');
  assert.equal(l.moving_time, 60);
  assert.equal(l.start_date_local, '2026-12-04T18:30:00');
});

test('ligneFin garde le début, prend la durée réelle et estime la charge', () => {
  const r = ligneFin('2026-12-04T18:30:00', 3492, { nom: '  Pectoraux  ', rpe: 7 });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.ligne.name, 'Pectoraux');
    assert.equal(r.ligne.start_date_local, '2026-12-04T18:30:00');
    assert.equal(r.ligne.moving_time, 3492);
    assert.equal(r.ligne.rpe, 7);
    assert.ok(r.ligne.tss > 0);
  }
});

test('ligneFin : nom vide = nom par défaut, durée d\'une minute au moins, effort contrôlé', () => {
  const a = ligneFin('2026-12-04T18:30:00', 5, { nom: '', rpe: null });
  assert.ok(a.ok);
  if (a.ok) {
    assert.equal(a.ligne.name, 'Séance de muscu');
    assert.equal(a.ligne.moving_time, 60);
  }
  assert.equal(ligneFin('2026-12-04T18:30:00', 3000, { nom: 'x', rpe: 11 }).ok, false);
  assert.equal(ligneFin('2026-12-04T18:30:00', 3000, { nom: 'x'.repeat(121), rpe: null }).ok, false);
});

// --- Programme prévu aujourd'hui ---
import { exercicesDuProgramme, programmePrevuAujourdhui } from '../../src/data/sports/seance-directe.ts';
import type { Prevue, ProgrammeForce } from '../../src/data/types.ts';

const prog = (id: string, n = 2): ProgrammeForce => ({ id, name: 'PUSH', created_at: '2026-01-01', notes: null, exercises: Array.from({ length: n }, (_, i) => ({ key: `ex${i}`, name: `Exo ${i}`, group: 'Pecs', sets: 3, reps: 8, weight: 20 })) });
const prevue = (reste: Partial<Prevue> = {}): Prevue => ({ id: 'p1', name: null, date: '2026-12-04', sport: 'WeightTraining', duration: 60, tss: null, category: 'entrainement', km: null, programme_id: 'g1', ...reste });

test('programmePrevuAujourdhui : séance de muscu prévue aujourd\'hui avec programme relié', () => {
  assert.equal(programmePrevuAujourdhui([prevue()], [prog('g1')], '2026-12-04')?.id, 'g1');
});

test('programmePrevuAujourdhui : null sans programme relié, un autre jour, un autre sport, une compétition ou un programme vide', () => {
  assert.equal(programmePrevuAujourdhui([prevue({ programme_id: undefined })], [prog('g1')], '2026-12-04'), null);
  assert.equal(programmePrevuAujourdhui([prevue({ date: '2026-12-05' })], [prog('g1')], '2026-12-04'), null);
  assert.equal(programmePrevuAujourdhui([prevue({ sport: 'Run' })], [prog('g1')], '2026-12-04'), null);
  assert.equal(programmePrevuAujourdhui([prevue({ category: 'competition' })], [prog('g1')], '2026-12-04'), null);
  assert.equal(programmePrevuAujourdhui([prevue()], [prog('g1', 0)], '2026-12-04'), null);
  assert.equal(programmePrevuAujourdhui([prevue()], [], '2026-12-04'), null);
  assert.equal(programmePrevuAujourdhui(null, null, '2026-12-04'), null);
});

test('exercicesDuProgramme : garde l\'ordre du programme', () => {
  assert.deepEqual(exercicesDuProgramme(prog('g1', 2)), [{ cle: 'ex0', nom: 'Exo 0', groupe: 'Pecs' }, { cle: 'ex1', nom: 'Exo 1', groupe: 'Pecs' }]);
});

test('serieProposee : avec le numéro, reprend la série du même numéro de la dernière séance', () => {
  const hist = [
    { reps: 8, weight_kg: 30, date: '2026-11-28', set_no: 1 },
    { reps: 8, weight_kg: 30, date: '2026-11-28', set_no: 2 },
    { reps: 6, weight_kg: 30, date: '2026-11-28', set_no: 3 },
    { reps: 12, weight_kg: 20, date: '2026-11-01', set_no: 3 },
  ];
  const faites = [{ reps: 8, weight_kg: 32 }, { reps: 7, weight_kg: 32 }];
  assert.deepEqual(serieProposee(faites, hist, 3), { reps: '6', poids: '30', rir: '', repos: '' });
  // Pas de série 4 la dernière fois : on retombe sur la dernière série de cette séance
  assert.deepEqual(serieProposee([...faites, { reps: 6, weight_kg: 30 }], hist, 4), { reps: '6', poids: '30', rir: '', repos: '' });
  assert.deepEqual(serieProposee(faites, [], 3), { reps: '7', poids: '32', rir: '', repos: '' });
});

import { retirerLigneAVenir } from '../../src/data/sports/seance-directe.ts';

test('retirerLigneAVenir : valider l\'unique ligne en laisse une nouvelle (la suite proposée)', () => {
  assert.deepEqual(retirerLigneAVenir({}, undefined, 'dc', 0, 1), { brouillons: {}, nb: 1 });
  assert.deepEqual(retirerLigneAVenir({ 'dc#0': { reps: '9' } }, 1, 'dc', 0, 1), { brouillons: {}, nb: 1 });
});

test('retirerLigneAVenir : les lignes suivantes et leurs saisies remontent, les autres exercices ne bougent pas', () => {
  const r = retirerLigneAVenir({ 'dc#0': { a: 1 }, 'dc#1': { a: 2 }, 'dc#2': { a: 3 }, 'dips#1': { a: 9 } }, 3, 'dc', 1, 1);
  assert.deepEqual(r, { brouillons: { 'dc#0': { a: 1 }, 'dc#1': { a: 3 }, 'dips#1': { a: 9 } }, nb: 2 });
});

test('retirerLigneAVenir : retirer (croix) la dernière ligne n\'en laisse aucune', () => {
  assert.equal(retirerLigneAVenir({}, 1, 'dc', 0, 0).nb, 0);
});

import { nbSeriesDerniereFois } from '../../src/data/sports/seance-directe.ts';

test('nbSeriesDerniereFois : 1 si jamais fait, sinon le nombre de séries de la dernière séance', () => {
  assert.equal(nbSeriesDerniereFois([]), 1);
  const h = [
    { date: '2026-11-01', activity_id: 'a' }, { date: '2026-11-01', activity_id: 'a' },
    { date: '2026-11-20', activity_id: 'b' }, { date: '2026-11-20', activity_id: 'b' }, { date: '2026-11-20', activity_id: 'b' }, { date: '2026-11-20', activity_id: 'b' },
  ];
  assert.equal(nbSeriesDerniereFois(h), 4);
  assert.equal(nbSeriesDerniereFois([{ date: '2026-11-20', activity_id: null }, { date: '2026-11-20', activity_id: null }]), 2);
});
