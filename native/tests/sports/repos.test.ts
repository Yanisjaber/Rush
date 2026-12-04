import test from 'node:test';
import assert from 'node:assert/strict';
import { reposMoyen, reposParle, texteRepos } from '../../src/data/sports/repos.ts';

test('texteRepos écrit la durée comme un chrono', () => {
  assert.equal(texteRepos(0), '0 s');
  assert.equal(texteRepos(45), '45 s');
  assert.equal(texteRepos(60), '1 min');
  assert.equal(texteRepos(90), '1:30');
  assert.equal(texteRepos(125), '2:05');
  assert.equal(texteRepos(180), '3 min');
});

test('texteRepos renvoie null quand rien n\'est enregistré ou que la valeur est absurde', () => {
  assert.equal(texteRepos(null), null);
  assert.equal(texteRepos(undefined), null);
  assert.equal(texteRepos(-5), null);
  assert.equal(texteRepos(Number.NaN), null);
});

test('reposParle donne une phrase lisible à voix haute', () => {
  assert.equal(reposParle(1), '1 seconde');
  assert.equal(reposParle(45), '45 secondes');
  assert.equal(reposParle(60), '1 minute');
  assert.equal(reposParle(90), '1 minute 30');
  assert.equal(reposParle(120), '2 minutes');
});

test('reposMoyen ignore les séries sans repos et renvoie null s\'il n\'y en a aucune', () => {
  assert.equal(reposMoyen([{ rest_s: 60 }, { rest_s: 120 }, {}]), 90);
  assert.equal(reposMoyen([{}, { rest_s: null as unknown as undefined }]), null);
  assert.equal(reposMoyen([]), null);
});

import { positionsRoues, secondesDepuisRoues, MINUTES_REPOS, SECONDES_REPOS, REPOS_PAR_DEFAUT_S } from '../../src/data/sports/repos.ts';

test('les roues de repos : 0 à 10 minutes, secondes de 5 en 5', () => {
  assert.equal(MINUTES_REPOS.length, 11);
  assert.deepEqual(SECONDES_REPOS.slice(0, 3), ['00', '05', '10']);
  assert.equal(SECONDES_REPOS[11], '55');
});

test('positionsRoues arrondit aux 5 s et propose 1:30 sans repos', () => {
  assert.deepEqual(positionsRoues(90), { minutes: 1, secondes: 6 });
  assert.deepEqual(positionsRoues(83), { minutes: 1, secondes: 5 }); // 85 s = 1:25
  assert.deepEqual(positionsRoues(125), { minutes: 2, secondes: 1 }); // 2:05
  assert.deepEqual(positionsRoues(0), { minutes: 0, secondes: 0 });
  assert.deepEqual(positionsRoues(null), positionsRoues(REPOS_PAR_DEFAUT_S));
  assert.deepEqual(positionsRoues(undefined), { minutes: 1, secondes: 6 });
});

test('positionsRoues plafonne à 10:55', () => {
  assert.deepEqual(positionsRoues(3600), { minutes: 10, secondes: 11 });
});

test('secondesDepuisRoues refait le repos et reste dans les bornes', () => {
  assert.equal(secondesDepuisRoues(1, 6), 90);
  assert.equal(secondesDepuisRoues(2, 1), 125);
  assert.equal(secondesDepuisRoues(0, 0), 0);
  assert.equal(secondesDepuisRoues(99, 99), 655);
  for (const s of [0, 30, 90, 125, 655]) {
    const p = positionsRoues(s);
    assert.equal(secondesDepuisRoues(p.minutes, p.secondes), s);
  }
});
