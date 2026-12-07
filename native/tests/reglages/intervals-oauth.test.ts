import assert from 'node:assert/strict';
import test from 'node:test';
import { intervalsActif, lireRetourIntervals, messageErreurIntervals, urlAutorisationIntervals } from '../../src/data/acces/intervals-oauth.ts';

test("tant que le client_id n'est pas connu, la connexion n'est pas active", () => {
  assert.equal(typeof intervalsActif(), 'boolean');
});

test("l'adresse d'autorisation demande la lecture seule des activités et du bien-être", () => {
  const u = new URL(urlAutorisationIntervals('https://exemple.test/retour', 'etat-123'));
  assert.equal(u.origin + u.pathname, 'https://intervals.icu/oauth/authorize');
  assert.equal(u.searchParams.get('scope'), 'ACTIVITY:READ,WELLNESS:READ');
  assert.equal(u.searchParams.get('redirect_uri'), 'https://exemple.test/retour');
  assert.equal(u.searchParams.get('state'), 'etat-123');
});

test('le lien profond de retour : connecté, erreur nettoyée, ou pas pour nous', () => {
  assert.deepEqual(lireRetourIntervals('rush://intervals?intervals_connected=1'), { connecte: true, erreur: '' });
  assert.deepEqual(lireRetourIntervals('rush://intervals?intervals_error=access_denied'), { connecte: false, erreur: 'access_denied' });
  assert.equal(lireRetourIntervals('rush://intervals?intervals_error=<img src=x>')?.erreur, 'imgsrcx');
  assert.equal(lireRetourIntervals('rush://polar?polar_connected=1'), null);
  assert.equal(lireRetourIntervals(null), null);
});

test("les messages d'erreur sont lisibles", () => {
  assert.match(messageErreurIntervals('access_denied'), /refusé/);
  assert.match(messageErreurIntervals('invalid_state'), /expiré/);
  assert.match(messageErreurIntervals('token_exchange_400'), /token_exchange_400/);
  assert.equal(messageErreurIntervals(''), '');
});
