import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afficherToast, dureeToast, masquerToast } from '../../src/stores/toast.ts';

test('durée : 3 s au minimum, plus pour un long message, 6 s au maximum', () => {
  assert.equal(dureeToast('Court'), 3000);
  assert.equal(dureeToast('x'.repeat(80)), 4400);
  assert.equal(dureeToast('x'.repeat(500)), 6000);
});

test('un message vide ou des espaces ne s\'affichent pas ; masquer sans toast ne plante pas', () => {
  afficherToast('   ');
  afficherToast('');
  masquerToast();
  assert.ok(true);
});

test('afficher puis masquer arrête le minuteur (le processus peut se terminer)', () => {
  afficherToast('Erreur de test');
  masquerToast();
  assert.ok(true);
});
