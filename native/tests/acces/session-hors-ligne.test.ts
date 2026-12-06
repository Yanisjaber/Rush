import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleStockageSession, lireSessionStockee } from '../../src/data/acces/session-hors-ligne.ts';

test('la clé suit le nom de projet Supabase', () => {
  assert.equal(cleStockageSession('https://abcdef.supabase.co'), 'sb-abcdef-auth-token');
});

test('une session complète est relue', () => {
  const texte = JSON.stringify({ access_token: 'a', refresh_token: 'r', expires_at: 1, user: { id: 'u1' } });
  assert.equal(lireSessionStockee(texte)?.user.id, 'u1');
});

test('un texte absent, illisible ou incomplet donne null', () => {
  assert.equal(lireSessionStockee(null), null);
  assert.equal(lireSessionStockee('pas du json'), null);
  assert.equal(lireSessionStockee('{"access_token":"a"}'), null);
  assert.equal(lireSessionStockee('{"access_token":"a","refresh_token":"r"}'), null);
  assert.equal(lireSessionStockee('null'), null);
});
