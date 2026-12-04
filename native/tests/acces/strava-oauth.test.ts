import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ECRAN_CONNEXIONS, lireRetourStrava, messageErreurStrava, routeDuLienProfond, urlAutorisationStrava } from '../../src/data/acces/strava-oauth.ts';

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

test("le lien de retour Strava est envoyé sur l'écran Connexions, les autres liens ne bougent pas", () => {
  for (const lien of ['rush://strava?strava_connected=1', 'rush://strava?strava_error=access_denied', 'rush://strava', '/strava', '/strava?strava_connected=1', 'RUSH://Strava?x=1']) {
    assert.equal(routeDuLienProfond(lien), ECRAN_CONNEXIONS, lien);
  }
  for (const lien of ['/', '/parametres/connexions', '/seance?id=3', 'rush://seance?id=3', '/stravaX', 'rush://stravamania', 'https://evil.fr/strava']) {
    assert.equal(routeDuLienProfond(lien), lien, lien);
  }
});
