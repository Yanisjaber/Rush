import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lireRetourStrava, messageErreurStrava, urlAutorisationStrava } from '../../src/data/acces/strava-oauth.ts';

test("l'adresse d'autorisation porte le state, les droits et le retour serveur", () => {
  const u = new URL(urlAutorisationStrava('https://x.supabase.co/functions/v1/strava-oauth-callback', 'abc123'));
  assert.equal(u.origin + u.pathname, 'https://www.strava.com/oauth/authorize');
  assert.equal(u.searchParams.get('state'), 'abc123');
  assert.equal(u.searchParams.get('scope'), 'read,activity:read_all');
  assert.equal(u.searchParams.get('redirect_uri'), 'https://x.supabase.co/functions/v1/strava-oauth-callback');
});

test('retour réussi, refusé, ou lien étranger', () => {
  assert.deepEqual(lireRetourStrava('rush://strava?strava_connected=1'), { connecte: true, erreur: '' });
  assert.deepEqual(lireRetourStrava('rush://strava?strava_error=access_denied'), { connecte: false, erreur: 'access_denied' });
  assert.equal(lireRetourStrava('rush://autre?strava_connected=1'), null);
  assert.equal(lireRetourStrava('https://evil.fr/?strava_connected=1'), null);
  assert.equal(lireRetourStrava(null), null);
});

test("l'erreur du lien est nettoyée avant affichage", () => {
  const r = lireRetourStrava('rush://strava?strava_error=%3Cimg%20src%3Dx%3E_ok');
  assert.equal(r?.erreur, 'imgsrcx_ok');
  assert.match(messageErreurStrava('access_denied'), /refusé/);
  assert.match(messageErreurStrava('db_insert_failed'), /db_insert_failed/);
});
