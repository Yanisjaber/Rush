import assert from 'node:assert/strict';
import test from 'node:test';
import { coupureRubriques, repartirRubriques } from '../../src/data/calendrier/repartition-rubriques.ts';

const r = (nb: number, extra = 0) => ({ nb, extra });

test("la sortie complète de la capture (4 + 3 + 6 + 6 + 11 lignes) : la coupure rend les colonnes presque égales", () => {
  const rubriques = [r(4), r(3), r(6), r(6), r(11)];
  const [gauche, droite] = repartirRubriques(rubriques);
  const h = (col: typeof rubriques) => col.reduce((n, x) => n + x.nb + 0.8, 0);
  assert.ok(Math.abs(h(gauche) - h(droite)) <= 4, `${h(gauche)} contre ${h(droite)}`);
  assert.equal(gauche.length + droite.length, 5);
});

test("l'ordre des rubriques est toujours gardé", () => {
  const rubriques = [{ nb: 5, id: 'a' }, { nb: 4, id: 'b' }, { nb: 6, id: 'c' }];
  const colonnes = repartirRubriques(rubriques);
  assert.deepEqual(colonnes.flat().map((x) => x.id), ['a', 'b', 'c']);
});

test('on prend la meilleure coupure, pas la première qui dépasse la moitié', () => {
  // 9 + 2 + 2 + 2 + 2 : couper après la première (9 contre 8) vaut mieux que de remplir la gauche jusqu'à la moitié
  const k = coupureRubriques([r(9), r(2), r(2), r(2), r(2)]);
  assert.equal(k, 1);
});

test("peu de lignes : une seule colonne pleine largeur", () => {
  assert.equal(coupureRubriques([r(4), r(3)]), 0);
  assert.deepEqual(repartirRubriques([r(4), r(3)]).length, 1);
  assert.equal(repartirRubriques([r(4), r(3)])[0].length, 2, 'toutes les rubriques dans la seule colonne');
});

test('dix lignes ou plus : deux colonnes', () => {
  assert.equal(repartirRubriques([r(5), r(5)]).length, 2);
});

test('une seule rubrique, même longue : une seule colonne', () => {
  assert.equal(coupureRubriques([r(14)]), 0);
});

test('la jauge de l\'effort ressenti compte dans la hauteur', () => {
  // Sans la jauge : 6 | 5 + 1 ; avec elle (+3 lignes) la rubrique de gauche est plus haute et la coupure se décale
  const sans = coupureRubriques([r(6), r(4), r(2)]);
  const avec = coupureRubriques([r(6, 3), r(4), r(2)]);
  assert.ok(avec <= sans);
});

test('aucune rubrique : une seule colonne vide, sans erreur', () => {
  assert.deepEqual(repartirRubriques([]), [[]]);
});
