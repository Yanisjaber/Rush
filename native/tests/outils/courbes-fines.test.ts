import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cheminDroit,
  completerSerie,
  courbesFinesDepuisListes,
  fenetre,
  indiceLePlusProche,
  indicesAdessiner,
  portionMin,
  positions,
} from '../../src/data/outils/courbes-fines.ts';
import { courbesDepuisFlux } from '../../src/data/outils/courbes-sortie.ts';

const rampe = (n: number) => Array.from({ length: n }, (_, i) => i);

test('completerSerie : les trous sont tracés en ligne droite entre leurs voisins, les extrémités recopient la valeur la plus proche', () => {
  const s = completerSerie([10, 10, 10, null, null, 40, 40, 40, 40, 40], () => true, 10);
  assert.deepEqual(s?.slice(2, 6), [10, 20, 30, 40]);
  const bord = completerSerie([null, 5, 5, 5, 5, 5, 5, 5, 5, null], () => true, 10);
  assert.equal(bord?.[0], 5);
  assert.equal(bord?.[9], 5);
});

test('completerSerie : moins de 70 % de points valides = la mesure n\'existe pas', () => {
  assert.equal(completerSerie([1, 2, 3, null, null, null, null, null, null, null], () => true, 10), null);
});

test('completerSerie : un zéro est une vraie valeur (cadence ou puissance en roue libre)', () => {
  const s = completerSerie([0, 0, 120, 130, 0, 0, 100, 100, 100, 100], (v) => v >= 0, 10);
  assert.deepEqual(s?.slice(0, 2), [0, 0]);
  assert.equal(s?.[4], 0);
});

test('positions : la distance parcourue, jamais décroissante ; un arrêt est un paquet de points au même endroit', () => {
  const { f, parDistance } = positions(6, [0, 100, 200, 200, 200, 400]);
  assert.equal(parDistance, true);
  assert.deepEqual(f, [0, 0.25, 0.5, 0.5, 0.5, 1]);
  const recul = positions(4, [0, 100, 50, 200]).f;
  assert.deepEqual(recul, [0, 0.5, 0.5, 1], 'une distance qui recule (GPS) ne fait jamais reculer la courbe');
});

test('positions : sans distance, le rang du point', () => {
  const { f, parDistance } = positions(5, []);
  assert.equal(parDistance, false);
  assert.deepEqual(f, [0, 0.25, 0.5, 0.75, 1]);
});

test('fenetre : les points de la vue, plus un de chaque côté pour que la courbe aille jusqu\'aux bords, et au moins deux points', () => {
  const f = rampe(101).map((i) => i / 100);
  const [a, b] = fenetre(f, 0.2, 0.4);
  assert.equal(f[a] <= 0.2, true);
  assert.equal(f[b] >= 0.4, true);
  assert.ok(a >= 18 && b <= 42);
  const [c, d] = fenetre(f, 0.5, 0.5);
  assert.ok(d > c, 'toujours au moins deux points');
});

test('zoom jusqu\'à 50 m : sur 119 km, la plus petite portion fait 50 / 119 300 de la sortie', () => {
  assert.ok(Math.abs(portionMin(119.3) - 50 / 119300) < 1e-12);
  assert.equal(portionMin(null), 0.01);
  assert.equal(portionMin(0.03), 1, 'une sortie de moins de 50 m ne se zoome pas');
});

test('à 50 m, une fenêtre contient les points de la seconde (le zoom ne retombe pas sur quelques points par tranche)', () => {
  // 25 km/h = 7 m/s : 16 000 points sur 111 km ; une fenêtre de 50 m contient donc ~7 points
  const n = 16000;
  const f = rampe(n).map((i) => i / (n - 1));
  const [a, b] = fenetre(f, 0.5, 0.5 + portionMin(111));
  assert.ok(b - a + 1 >= 7 && b - a + 1 <= 10, `${b - a + 1} points`);
});

test('indicesAdessiner : peu de points, on les garde tous', () => {
  const f = rampe(50).map((i) => i / 49);
  const v = rampe(50);
  assert.deepEqual(indicesAdessiner(f, v, 0, 49, 100), rampe(50));
});

test('indicesAdessiner : beaucoup de points, les pics et les creux d\'une seconde restent entiers (aucune moyenne)', () => {
  const n = 10000;
  const f = rampe(n).map((i) => i / (n - 1));
  const v = rampe(n).map((i) => 150 + 5 * Math.sin(i / 50));
  v[4321] = 995; // un pic d'une seconde
  v[7777] = 0; // un creux d'une seconde
  const idx = indicesAdessiner(f, v, 0, n - 1, 300);
  assert.ok(idx.includes(4321), 'le pic est dessiné');
  assert.ok(idx.includes(7777), 'le creux est dessiné');
  assert.ok(idx.length <= 300 * 4, `${idx.length} points au plus quatre par colonne`);
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b), 'dans l\'ordre du temps');
  assert.equal(idx[0], 0);
  assert.equal(idx[idx.length - 1], n - 1);
});

test('cheminDroit : des segments droits, aucune courbe de Bézier', () => {
  const d = cheminDroit([[0, 10], [5.5, 20], [10, 0]]);
  assert.equal(d, 'M0.0 10.0L5.5 20.0L10.0 0.0');
  assert.ok(!d.includes('C'));
  assert.equal(cheminDroit([[0, NaN], [1, 2]]), 'M1.0 2.0', 'un point invalide est écarté');
});

test('indiceLePlusProche : le point le plus proche d\'une position', () => {
  const f = [0, 0.1, 0.5, 0.5, 1];
  assert.equal(indiceLePlusProche(f, 0.04), 0);
  assert.equal(indiceLePlusProche(f, 0.08), 1);
  assert.equal(indiceLePlusProche(f, 0.9), 4);
  assert.equal(indiceLePlusProche(f, 2), 4);
});

test('courbesFinesDepuisListes : un point par seconde, sans aucune moyenne', () => {
  const n = 200;
  const listes: Record<string, number[]> = {
    time: rampe(n),
    distance: rampe(n).map((i) => i * 7),
    velocity_smooth: rampe(n).map((i) => (i % 2 === 0 ? 6 : 8)), // en dents de scie : une moyenne l'écraserait
    heartrate: rampe(n).map(() => 140),
    watts: rampe(n).map((i) => (i === 100 ? 995 : 150)),
  };
  const c = courbesFinesDepuisListes((t) => listes[t] ?? []);
  assert.ok(c);
  assert.equal(c.n, n);
  assert.equal(c.vitesse?.length, n);
  assert.deepEqual(c.vitesse?.slice(0, 4), [6, 8, 6, 8], 'la dent de scie est intacte');
  assert.equal(c.watts?.[100], 995, 'le pic d\'une seconde est là');
  assert.equal(c.parDistance, true);
  assert.equal(c.f[n - 1], 1);
});

test('les courbes d\'une sortie portent leur version seconde par seconde, en plus des tranches', () => {
  const n = 300;
  const flux = {
    time: { data: rampe(n) },
    distance: { data: rampe(n).map((i) => i * 7) },
    velocity_smooth: { data: rampe(n).map(() => 7) },
    watts: { data: rampe(n).map((i) => 100 + (i % 10)) },
  };
  const c = courbesDepuisFlux(flux);
  assert.ok(c);
  assert.equal(c.n, 120, 'les tranches servent encore aux autres écrans');
  assert.equal(c.fin?.n, n, 'le graphe a un point par seconde');
});

test('sans assez de points, pas de courbes', () => {
  assert.equal(courbesFinesDepuisListes(() => [1, 2, 3]), null);
});
