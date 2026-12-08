import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formulaireNoteVide, validerNote } from '../../src/data/calendrier/ajouts.ts';
import { estEnCours, notesDuJour, prolongerEnCours } from '../../src/data/calendrier/annotations.ts';
import { lignesDetail, nettoyerDetails } from '../../src/data/sante/sante-notes.ts';
import type { Note } from '../../src/data/types.ts';

const AUJ = '2026-12-08';

const blessureEnCours = (de: string) => ({ ...formulaireNoteVide(de), type: 'blessure' as const, details: { zone: 'genou', cote: 'droit', nature: 'tendinite', douleur: 4, en_cours: true } });

test('validerNote : une blessure en cours n\'a pas de date de fin saisie, elle va jusqu\'à aujourd\'hui', () => {
  const r = validerNote(blessureEnCours('2026-11-20'), undefined, AUJ);
  assert.ok(r.ok);
  assert.equal(r.ligne.from_date, '2026-11-20');
  assert.equal(r.ligne.to_date, AUJ);
  assert.equal(r.ligne.details?.en_cours, true);
});

test('validerNote : une blessure en cours dépasse la limite de 90 jours sans être refusée', () => {
  const r = validerNote(blessureEnCours('2026-01-05'), undefined, AUJ);
  assert.ok(r.ok);
  assert.equal(r.ligne.to_date, AUJ);
});

test('validerNote : une blessure en cours qui commence plus tard finit le jour de son début', () => {
  const r = validerNote(blessureEnCours('2026-12-20'), undefined, AUJ);
  assert.ok(r.ok);
  assert.equal(r.ligne.to_date, '2026-12-20');
});

test('validerNote : une blessure terminée garde ses règles (fin après le début, 90 jours au plus)', () => {
  const base = { ...blessureEnCours('2026-11-20'), details: { zone: 'genou' } };
  assert.equal(validerNote({ ...base, a: '2026-11-10' }, undefined, AUJ).ok, false);
  assert.equal(validerNote({ ...base, de: '2026-01-01', a: '2026-06-30' }, undefined, AUJ).ok, false);
  const ok = validerNote({ ...base, a: '2026-12-01' }, undefined, AUJ);
  assert.ok(ok.ok && ok.ligne.to_date === '2026-12-01' && ok.ligne.details?.en_cours === undefined);
});

test('validerNote : « en cours » ne compte que pour une blessure', () => {
  const maladie = { ...formulaireNoteVide('2026-12-01'), type: 'maladie' as const, a: '2026-12-03', details: { maladie: 'grippe', en_cours: true } as never };
  const r = validerNote(maladie, undefined, AUJ);
  assert.ok(r.ok);
  assert.equal(r.ligne.to_date, '2026-12-03');
  assert.equal(r.ligne.details?.en_cours, undefined);
});

test('nettoyerDetails : en_cours n\'est gardé que pour une blessure et seulement s\'il vaut vrai', () => {
  assert.equal(nettoyerDetails('blessure', { zone: 'genou', en_cours: true })?.en_cours, true);
  assert.equal(nettoyerDetails('blessure', { zone: 'genou', en_cours: 'oui' })?.en_cours, undefined);
  assert.equal(nettoyerDetails('blessure', { zone: 'genou', en_cours: false })?.en_cours, undefined);
  assert.equal(nettoyerDetails('indisponible', { motif: 'travail', en_cours: true })?.en_cours, undefined);
});

test('lignesDetail : une blessure en cours affiche son statut', () => {
  assert.ok(lignesDetail({ type: 'blessure', text: null, details: { zone: 'genou', en_cours: true } }).some((l) => l.etiquette === 'Statut' && l.valeur === 'En cours'));
  assert.ok(!lignesDetail({ type: 'blessure', text: null, details: { zone: 'genou' } }).some((l) => l.etiquette === 'Statut'));
});

const note = (suite: Partial<Note>): Note => ({ id: 'a', type: 'blessure', text: null, color: '#f87171', from_date: '2026-11-20', to_date: '2026-11-25', details: { zone: 'genou', en_cours: true }, ...suite });

test('prolongerEnCours : une blessure en cours dure jusqu\'à aujourd\'hui et sa fin enregistrée est à rafraîchir', () => {
  const r = prolongerEnCours([note({})], AUJ);
  assert.equal(r.notes[0].to_date, AUJ);
  assert.deepEqual(r.aRafraichir, ['a']);
  assert.ok(estEnCours(r.notes[0]));
  assert.equal(notesDuJour(r.notes, '2026-12-05').length, 1); // visible les jours entre le début et aujourd'hui
  assert.equal(notesDuJour(r.notes, '2026-12-09').length, 0); // pas dans le futur
});

test('prolongerEnCours : rien à faire pour une blessure terminée, une autre note ou une fin déjà à jour', () => {
  const terminee = note({ id: 'b', details: { zone: 'genou' } });
  const maladie = note({ id: 'c', type: 'maladie', details: { maladie: 'grippe' } });
  const aJour = note({ id: 'd', to_date: AUJ });
  const r = prolongerEnCours([terminee, maladie, aJour], AUJ);
  assert.deepEqual(r.notes, [terminee, maladie, aJour]);
  assert.deepEqual(r.aRafraichir, []);
});
