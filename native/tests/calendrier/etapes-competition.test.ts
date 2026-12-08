import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allureEtape, etapesDepuisBase, etapesVides, totalEtapes, validerEtapes, type EtapeForm } from '../../src/data/calendrier/etapes-competition.ts';
import { formulaireCompetitionVide, formulaireDepuisCompetition, prevueDepuisLigne, validerCompetition } from '../../src/data/calendrier/ajouts.ts';

const DATE = '2027-06-12';

/** Un triathlon M complet : 1 500 m · 40 km · 10 km, objectif 2:25:00. */
function triM(): EtapeForm[] {
  const e = etapesVides('Triathlon');
  const mets = (i: number, distance: string, heures: string, minutes: string) => (e[i] = { ...e[i], distance, heures, minutes });
  mets(0, '1500', '', '26');
  mets(1, '', '', '2');
  mets(2, '40', '1', '12');
  mets(3, '', '', '1');
  mets(4, '10', '', '44');
  return e;
}

test('etapesVides : triathlon = nage, T1, vélo, T2, course ; duathlon = course d\'abord', () => {
  assert.deepEqual(etapesVides('Triathlon').map((e) => e.disc), ['swim', 't1', 'bike', 't2', 'run']);
  assert.deepEqual(etapesVides('Duathlon').map((e) => e.disc), ['run', 't1', 'bike', 't2', 'run']);
});

test('validerEtapes : rien de rempli → pas d\'étapes', () => {
  const r = validerEtapes(etapesVides('Triathlon'));
  assert.ok(r.ok && r.stages === null && r.km === null && r.minutes === null);
});

test('validerEtapes : un triathlon M complet donne 51,5 km et 2:25:00', () => {
  const r = validerEtapes(triM());
  assert.ok(r.ok && r.stages);
  assert.equal(r.km, 51.5);
  assert.equal(r.minutes, 145);
  assert.deepEqual(r.stages[0], { disc: 'swim', km: 1.5, min: 26 });
  assert.deepEqual(r.stages[2], { disc: 'bike', km: 40, min: 72 });
  assert.deepEqual(r.stages[1], { disc: 't1', km: null, min: 2 });
});

test('validerEtapes : un temps manquant → pas de temps total (un total partiel serait faux)', () => {
  const e = triM();
  e[4] = { ...e[4], minutes: '' };
  const r = validerEtapes(e);
  assert.ok(r.ok);
  assert.equal(r.minutes, null);
  assert.equal(r.km, 51.5);
});

test('validerEtapes : refuse une distance illisible, trop grande, ou un temps hors bornes', () => {
  const a = triM();
  a[2] = { ...a[2], distance: 'abc' };
  assert.equal(validerEtapes(a).ok, false);
  const b = triM();
  b[0] = { ...b[0], distance: '50000' }; // 50 km de nage
  assert.equal(validerEtapes(b).ok, false);
  const c = triM();
  c[4] = { ...c[4], heures: '99', minutes: '59' }; // plus de 24 h
  assert.equal(validerEtapes(c).ok, false);
  assert.equal(validerEtapes([]).ok, false);
});

test('validerEtapes : la virgule décimale passe, la distance d\'une transition est ignorée', () => {
  const e = etapesVides('Triathlon');
  e[2] = { ...e[2], distance: '40,5' };
  e[1] = { ...e[1], distance: '999' };
  const r = validerEtapes(e);
  assert.ok(r.ok && r.km === 40.5);
  assert.equal(r.stages?.[1].km, null);
});

test('etapesDepuisBase : relit ce qu\'on a écrit, et ignore un contenu illisible', () => {
  const r = validerEtapes(triM());
  assert.ok(r.ok);
  assert.deepEqual(etapesDepuisBase(r.stages, 'Triathlon'), triM().map((e) => ({ ...e, minutes: e.minutes === '12' ? '12' : e.minutes })));
  assert.deepEqual(etapesDepuisBase(null, 'Triathlon'), etapesVides('Triathlon'));
  assert.deepEqual(etapesDepuisBase('n\'importe quoi', 'Triathlon'), etapesVides('Triathlon'));
  assert.deepEqual(etapesDepuisBase([{ disc: 'bike' }, 1, 2, 3, 4], 'Triathlon'), etapesVides('Triathlon')); // mauvais ordre
});

test('allureEtape : nage au 100 m, vélo en km/h, course au km, rien pour une transition', () => {
  const e = triM();
  console.log('allure nage :', allureEtape(e[0])?.valeur, '| course :', allureEtape(e[4])?.valeur);
  assert.ok(allureEtape(e[0])?.valeur.includes('100'));
  assert.equal(allureEtape(e[2])?.valeur, '33,3 km/h');
  assert.ok(allureEtape(e[4])?.valeur.startsWith('4'));
  assert.equal(allureEtape(e[1]), null);
  assert.equal(allureEtape(etapesVides('Triathlon')[2]), null);
});

test('totalEtapes : somme seulement quand chaque étape a un temps', () => {
  assert.equal(totalEtapes(triM()), 145);
  const e = triM();
  e[3] = { ...e[3], minutes: '' };
  assert.equal(totalEtapes(e), null);
});

test('validerCompetition : un triathlon prend sa distance, son temps cible et ses étapes depuis les étapes', () => {
  const f = { ...formulaireCompetitionVide('triathlon', []), nom: 'Triathlon d\'Annecy', type: 'Triathlon', etapes: triM() };
  const r = validerCompetition(f, DATE);
  assert.ok(r.ok);
  assert.equal(r.ligne.km, 51.5);
  assert.equal(r.ligne.duration, 145);
  assert.equal(r.ligne.stages?.length, 5);
});

test('validerCompetition : sans étapes remplies, le temps cible saisi reste utilisé et aucune étape n\'est écrite', () => {
  const f = { ...formulaireCompetitionVide('triathlon', []), nom: 'Triathlon', type: 'Triathlon', cible: '2h30' };
  const r = validerCompetition(f, DATE);
  assert.ok(r.ok);
  assert.equal(r.ligne.duration, 150);
  assert.equal('stages' in r.ligne, false);
});

test('validerCompetition : un sport sans étapes n\'écrit jamais d\'étapes', () => {
  const f = { ...formulaireCompetitionVide('course', []), nom: 'Marathon', type: 'Run', etapes: triM() };
  const r = validerCompetition(f, DATE);
  assert.ok(r.ok);
  assert.equal('stages' in r.ligne, false);
});

test('rouvrir une compétition de triathlon : les étapes reviennent dans le formulaire', () => {
  const f = { ...formulaireCompetitionVide('triathlon', []), nom: 'Triathlon', type: 'Triathlon', etapes: triM() };
  const r = validerCompetition(f, DATE);
  assert.ok(r.ok);
  const rouvert = formulaireDepuisCompetition(prevueDepuisLigne('id', r.ligne));
  assert.deepEqual(rouvert.etapes, triM());
});
