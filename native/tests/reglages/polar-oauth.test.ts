import assert from 'node:assert/strict';
import test from 'node:test';
import { CLIENT_ID_POLAR, lireRetourPolar, messageErreurPolar, urlAutorisationPolar } from '../../src/data/acces/polar-oauth.ts';
import { routeDuLienProfond } from '../../src/data/acces/strava-oauth.ts';

test("l'adresse d'autorisation Polar contient le client, le state et aucun secret", () => {
  const u = new URL(urlAutorisationPolar('abc123'));
  assert.equal(u.origin + u.pathname, 'https://flow.polar.com/oauth2/authorization');
  assert.equal(u.searchParams.get('client_id'), CLIENT_ID_POLAR);
  assert.equal(u.searchParams.get('state'), 'abc123');
  assert.equal(u.searchParams.get('response_type'), 'code');
  assert.equal(u.searchParams.has('client_secret'), false);
});

test('lecture du retour de Polar', () => {
  assert.deepEqual(lireRetourPolar('rush://polar?polar_connected=1'), { connecte: true, erreur: '' });
  assert.deepEqual(lireRetourPolar('rush://polar?polar_error=invalid_state'), { connecte: false, erreur: 'invalid_state' });
  assert.equal(lireRetourPolar('rush://strava?strava_connected=1'), null);
  assert.equal(lireRetourPolar(null), null);
  // une erreur venue d'une adresse est nettoyée : plus aucun caractère de balise
  assert.doesNotMatch(lireRetourPolar('rush://polar?polar_error=<img src=x onerror=1>')?.erreur ?? '', /[<>= ]/);
});

test("messages d'erreur", () => {
  assert.match(messageErreurPolar('invalid_state'), /expiré/);
  assert.match(messageErreurPolar('consent_missing'), /conditions/);
  assert.equal(messageErreurPolar(''), '');
});

test('le lien profond rush://polar ramène sur Connexions', () => {
  assert.equal(routeDuLienProfond('rush://polar?polar_connected=1'), '/parametres/connexions');
  assert.equal(routeDuLienProfond('/polar'), '/parametres/connexions');
  assert.equal(routeDuLienProfond('/calendrier'), '/calendrier');
});
