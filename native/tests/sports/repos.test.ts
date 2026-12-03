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
