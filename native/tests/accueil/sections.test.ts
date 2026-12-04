import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WIDGETS } from '../../src/data/accueil/registre.ts';
import { decouper, rangerParDefaut, regrouper, SECTION_DU_WIDGET, sectionDe, SECTIONS } from '../../src/data/accueil/sections.ts';
import { placerGrille, solitaires } from '../../src/data/accueil/grille.ts';
import type { Taille } from '../../src/data/types.ts';

const w = (id: string, taille: Taille = 'm') => ({ id, taille });

test('chaque widget du registre a sa section écrite, et toute section écrite est connue', () => {
  const connues = new Set(SECTIONS.map((s) => s.cle));
  for (const id of Object.keys(WIDGETS)) assert.ok(Object.hasOwn(SECTION_DU_WIDGET, id), `${id} n'a pas de section`);
  for (const [id, cle] of Object.entries(SECTION_DU_WIDGET)) {
    assert.ok(Object.hasOwn(WIDGETS, id), `${id} n'est pas un widget`);
    assert.ok(connues.has(cle), `${id} : section inconnue ${cle}`);
  }
});

test('sectionDe : un identifiant qui n\'est pas un widget (constructor, __proto__) tombe dans Performance', () => {
  assert.equal(sectionDe('constructor'), 'performance');
  assert.equal(sectionDe('__proto__'), 'performance');
  assert.equal(sectionDe('objectif'), 'avenir');
  assert.equal(sectionDe('chiffrescles'), 'cles');
});

test('sections : seules les chiffres clés n\'ont pas de titre, les autres ont un lien vers leur écran', () => {
  for (const s of SECTIONS) {
    if (s.cle === 'cles') assert.equal(s.titre, null);
    else assert.ok(s.titre && s.lien, s.cle);
  }
});

test('regrouper : range par section dans l\'ordre fixe, garde l\'ordre à l\'intérieur, ne change pas la liste de départ', () => {
  const depart = [w('forme'), w('semaine'), w('objectif'), w('records'), w('chiffrescles'), w('dernieres'), w('aujourdhui')];
  const copie = depart.map((x) => ({ ...x }));
  assert.deepEqual(regrouper(depart).map((x) => x.id), ['chiffrescles', 'objectif', 'aujourdhui', 'semaine', 'dernieres', 'records', 'forme']);
  assert.deepEqual(depart, copie);
});

test('regrouper : idempotent, et vide donne vide', () => {
  const une = regrouper([w('forme'), w('semaine'), w('objectif')]);
  assert.deepEqual(regrouper(une), une);
  assert.deepEqual(regrouper([]), []);
});

test('decouper : une entrée par section non vide, les S seuls sont comptés section par section', () => {
  const liste = [w('objectif', 's'), w('semaine', 's'), w('dernieres', 's'), w('forme', 'm')];
  const d = decouper(liste);
  assert.deepEqual(d.map((s) => s.section.cle), ['avenir', 'semaine', 'forme']);
  // objectif est seul dans « avenir » ; semaine et dernières vont ensemble dans « semaine »
  assert.deepEqual(d[0].seuls, [true]);
  assert.deepEqual(d[1].seuls, [false, false]);
  assert.deepEqual(d[2].seuls, [false]);
});

test('rangerParDefaut : une tuile S restée seule dans sa section passe en M, les autres tailles ne bougent pas', () => {
  const r = rangerParDefaut([w('forme', 's'), w('objectif', 's'), w('avenir', 's'), w('charge', 'l')]);
  assert.deepEqual(r.map((x) => [x.id, x.taille]), [['objectif', 's'], ['avenir', 's'], ['forme', 'm'], ['charge', 'l']]);
});

test('rangerParDefaut : renvoie des copies', () => {
  const depart = [w('objectif', 'm')];
  rangerParDefaut(depart)[0].taille = 'l';
  assert.equal(depart[0].taille, 'm');
});

test('solitaires avec coupures : une suite de S ne traverse pas un début de section', () => {
  const tailles: Taille[] = ['s', 's', 's', 's'];
  assert.deepEqual(solitaires(tailles), [false, false, false, false]);
  // Une coupure avant le 2e : le 1er est seul, puis trois S dont le dernier est seul
  assert.deepEqual(solitaires(tailles, [false, true, false, false]), [true, false, false, true]);
});

test('placerGrille : un début de section commence une nouvelle ligne même à côté d\'un S', () => {
  const s = { taille: 's' as const, w: 100, h: 50 };
  const p = placerGrille([s, { ...s, coupure: true }, s], 200);
  // Le 1er est seul (centré), le 2e ouvre une section sur une nouvelle ligne, le 3e se range à côté
  assert.deepEqual(p, [{ x: 50, y: 0 }, { x: 0, y: 50 }, { x: 100, y: 50 }]);
});
