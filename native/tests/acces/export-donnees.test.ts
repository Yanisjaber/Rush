import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHOIX_EXPORT, construireExport, nomFichierExport, tablesDesChoix, TABLES_EXPORT, type LirePage } from '../../src/data/acces/export-donnees.ts';

test('chaque catégorie proposée a des tables, et les flux GPS sont décochés au départ', () => {
  for (const c of CHOIX_EXPORT) assert.ok(tablesDesChoix([c.id]).length > 0, c.id);
  assert.equal(CHOIX_EXPORT.find((c) => c.id === 'streams')?.parDefaut, false);
});

test('aucune clé en double, et jamais de jeton ni de secret dans les colonnes', () => {
  const cles = TABLES_EXPORT.map((t) => t.cle);
  assert.equal(new Set(cles).size, cles.length);
  assert.ok(!TABLES_EXPORT.some((t) => /token|secret|vault/i.test(t.table + t.colonnes)));
});

test("seules les catégories cochées sont lues", async () => {
  const lues: string[] = [];
  const lire: LirePage = async (table) => {
    lues.push(table);
    return { lignes: [{ a: 1 }], erreur: false };
  };
  const r = await construireExport(lire, ['sommeil'], 'a@b.fr');
  assert.deepEqual([...new Set(lues)].sort(), ['garmin_sleep', 'health_metrics']);
  assert.ok('sommeil' in r.contenu && !('seances' in r.contenu));
  assert.deepEqual(r.avertissements, []);
});

test('une table illisible est signalée sans bloquer les autres', async () => {
  const lire: LirePage = async (table) => (table === 'garmin_sleep' ? { lignes: [], erreur: true } : { lignes: [], erreur: false });
  const r = await construireExport(lire, ['sommeil'], 'a@b.fr');
  assert.deepEqual(r.avertissements, ['garmin_sleep']);
});

test('lecture par pages : continue tant que la page est pleine', async () => {
  let appels = 0;
  const lire: LirePage = async (_t, _c, debut) => {
    appels++;
    return { lignes: Array.from({ length: debut === 0 ? 1000 : 3 }, () => ({})), erreur: false };
  };
  const r = await construireExport(lire, ['profil'], 'a@b.fr');
  assert.equal((r.contenu.profil as unknown[]).length, 1003);
  assert.ok(appels >= 2);
});

test('nom du fichier daté', () => {
  assert.equal(nomFichierExport(new Date('2026-12-04T10:00:00Z')), 'rush-export-2026-12-04.json');
});
