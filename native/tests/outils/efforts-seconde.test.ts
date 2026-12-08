import test from 'node:test';
import assert from 'node:assert/strict';
import { effortsSeconde, indexSeconde, recordADuree, texteDureeSeconde } from '../../src/data/outils/efforts-seconde.ts';
import { meilleureMoyenne } from '../../src/data/outils/efforts-sortie.ts';

// Une sortie de 40 min à 1 Hz, avec des efforts variés
const N = 2400;
const temps = Array.from({ length: N }, (_, i) => i);
const watts = temps.map((i) => 150 + 100 * Math.sin(i / 37) + (i % 300 < 20 ? 250 : 0) + (i % 7));

test('effortsSeconde : une durée par seconde, et les mêmes valeurs que le calcul par durée', () => {
  const e = effortsSeconde(watts, temps);
  assert.ok(e);
  assert.equal(e.durees[0], 1);
  assert.equal(e.durees[1], 2);
  for (const d of [5, 10, 60, 300, 1200, 2000]) {
    const i = e.durees.indexOf(d);
    assert.ok(i >= 0, `durée ${d}`);
    const ref = meilleureMoyenne(watts, temps, d) as number;
    assert.ok(Math.abs(e.valeurs[i] - ref) < 1e-6, `${d} s : ${e.valeurs[i]} contre ${ref}`);
  }
});

test('effortsSeconde : un compteur à un point toutes les 17 s donne quand même la courbe dès 1 s', () => {
  const t = Array.from({ length: 200 }, (_, i) => i * 17);
  const w = t.map((_, i) => 100 + (i % 5) * 20);
  const e = effortsSeconde(w, t) as NonNullable<ReturnType<typeof effortsSeconde>>;
  assert.equal(e.durees[0], 1);
  assert.equal(e.valeurs[0], 180);
});

test('effortsSeconde : rien sans flux, ni sur une sortie trop courte', () => {
  assert.equal(effortsSeconde(undefined, temps), null);
  assert.equal(effortsSeconde([1, 2], [0, 1]), null);
});

test('effortsSeconde : une pause ne compte pas dans le temps de mouvement', () => {
  const t2 = temps.map((t, i) => (i < 1000 ? t : t + 600)); // 10 minutes d'arrêt au milieu
  const e = effortsSeconde(watts, t2) as NonNullable<ReturnType<typeof effortsSeconde>>;
  assert.ok(e.durees[e.durees.length - 1] < N + 30); // la pause n'allonge pas la plus longue durée
});

test('indexSeconde : la durée la plus proche', () => {
  const e = { durees: [1, 2, 3, 4, 5], valeurs: [5, 4, 3, 2, 1] };
  assert.equal(indexSeconde(e, 3), 2);
  assert.equal(indexSeconde(e, 3.4), 2);
  assert.equal(indexSeconde(e, 99), 4);
  assert.equal(indexSeconde(e, 0), 0);
});

test('recordADuree : exact sur une durée connue, relié en ligne droite entre deux, null au-delà', () => {
  const c = [{ duree: 60, top: [{ valeur: 400 } as never] }, { duree: 600, top: [{ valeur: 300 } as never] }, { duree: 1200, top: [{ valeur: 250 } as never] }];
  assert.deepEqual(recordADuree(c, 60), { valeur: 400, exact: true });
  const m = recordADuree(c, Math.sqrt(60 * 600)) as { valeur: number; exact: boolean };
  assert.equal(m.exact, false);
  assert.ok(Math.abs(m.valeur - 350) < 1e-6);
  assert.equal(recordADuree(c, 30), null);
  assert.equal(recordADuree(c, 5000), null);
});

test('texteDureeSeconde : à la seconde près sous une heure', () => {
  assert.equal(texteDureeSeconde(45), '45 s');
  assert.equal(texteDureeSeconde(725), '12 min 05 s');
  assert.equal(texteDureeSeconde(1200), '20 min');
  assert.equal(texteDureeSeconde(3720), '1 h 02');
});
