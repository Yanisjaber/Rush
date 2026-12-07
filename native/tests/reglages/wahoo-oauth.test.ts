import assert from 'node:assert/strict';
import test from 'node:test';
import { lireRetourWahoo, messageErreurWahoo, urlAutorisationWahoo } from '../../src/data/acces/wahoo-oauth.ts';

test("l'adresse d'autorisation demande la lecture seule des séances", () => {
  const u = new URL(urlAutorisationWahoo('https://exemple.test/retour', 'etat-123'));
  assert.equal(u.origin + u.pathname, 'https://api.wahooligan.com/oauth/authorize');
  assert.equal(u.searchParams.get('scope'), 'user_read workouts_read offline_data');
  assert.equal(u.searchParams.get('response_type'), 'code');
  assert.equal(u.searchParams.get('redirect_uri'), 'https://exemple.test/retour');
  assert.equal(u.searchParams.get('state'), 'etat-123');
  assert.ok(!/write/.test(u.searchParams.get('scope') ?? ''));
});

test('le lien profond de retour : connecté, erreur nettoyée, ou pas pour nous', () => {
  assert.deepEqual(lireRetourWahoo('rush://wahoo?wahoo_connected=1'), { connecte: true, erreur: '' });
  assert.deepEqual(lireRetourWahoo('rush://wahoo?wahoo_error=access_denied'), { connecte: false, erreur: 'access_denied' });
  assert.equal(lireRetourWahoo('rush://wahoo?wahoo_error=<img src=x>')?.erreur, 'imgsrcx');
  assert.equal(lireRetourWahoo('rush://polar?polar_connected=1'), null);
  assert.equal(lireRetourWahoo(null), null);
});

test("les messages d'erreur sont lisibles", () => {
  assert.match(messageErreurWahoo('access_denied'), /refusé/);
  assert.match(messageErreurWahoo('invalid_state'), /expiré/);
  assert.match(messageErreurWahoo('token_exchange_400'), /token_exchange_400/);
  assert.equal(messageErreurWahoo(''), '');
});
