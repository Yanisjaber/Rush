import assert from 'node:assert/strict';
import test from 'node:test';
import { parcourirAnnees, parcourirPages, type Progres } from '../../src/data/outils/historique-sources.ts';

test('les années sont parcourues de la plus ancienne à la plus récente, et celles qui sont passées sont notées', async () => {
  const vues: number[] = [];
  const notees: number[] = [];
  const progres: Progres[] = [];
  const r = await parcourirAnnees(2019, 2022, 0, async (a) => (vues.push(a), { erreur: '' }), async (a) => void notees.push(a), (p) => progres.push(p));
  assert.deepEqual(vues, [2019, 2020, 2021, 2022]);
  assert.deepEqual(notees, [2019, 2020, 2021], "l'année en cours n'est jamais notée : elle peut encore recevoir des données");
  assert.equal(r.etapes, 4);
  assert.equal(r.erreur, '');
  assert.deepEqual(progres[0], { etape: '2019', faites: 0, total: 4 });
  assert.deepEqual(progres.at(-1), { etape: '2022', faites: 4, total: 4 });
});

test('un parcours interrompu repart de l\'année suivante', async () => {
  const vues: number[] = [];
  await parcourirAnnees(2015, 2022, 2020, async (a) => (vues.push(a), { erreur: '' }), async () => {});
  assert.deepEqual(vues, [2021, 2022]);
});

test('la reprise ne fait jamais remonter avant la première année', async () => {
  const vues: number[] = [];
  await parcourirAnnees(2019, 2020, 2005, async (a) => (vues.push(a), { erreur: '' }), async () => {});
  assert.deepEqual(vues, [2019, 2020]);
});

test('une erreur arrête le parcours, garde ce qui est fait et ne note pas l\'année en échec', async () => {
  const notees: number[] = [];
  const r = await parcourirAnnees(2019, 2022, 0, async (a) => (a === 2021 ? { erreur: 'Whoop demande de patienter' } : { erreur: '' }), async (a) => void notees.push(a));
  assert.equal(r.erreur, 'Whoop demande de patienter');
  assert.equal(r.etapes, 2);
  assert.deepEqual(notees, [2019, 2020]);
});

test('rien à faire quand tout est déjà importé', async () => {
  let appels = 0;
  const r = await parcourirAnnees(2015, 2022, 2022, async () => (appels++, { erreur: '' }), async () => {});
  assert.equal(appels, 0);
  assert.equal(r.etapes, 0);
});

test('les pages avancent tant que le serveur dit qu\'il y a une suite, puis s\'arrêtent', async () => {
  const vues: number[] = [];
  const notees: number[] = [];
  const r = await parcourirPages(
    1,
    async (p) => (vues.push(p), { erreur: '', suite: p < 3, page: p + 1 }),
    async (p) => void notees.push(p),
  );
  assert.deepEqual(vues, [1, 2, 3]);
  assert.deepEqual(notees, [2, 3]);
  assert.equal(r.etapes, 3);
});

test('une page qui revient (séances en attente) est rappelée, puis on avance si elle ne se vide jamais', async () => {
  const vues: number[] = [];
  const r = await parcourirPages(
    1,
    async (p) => (vues.push(p), p === 1 ? { erreur: '', suite: true, page: 1 } : { erreur: '', suite: false, page: p }),
    async () => {},
    undefined,
    3,
  );
  assert.deepEqual(vues, [1, 1, 1, 2], 'trois essais sur la page 1, puis la page 2');
  assert.equal(r.erreur, '');
});

test('une erreur de page arrête tout et dit où reprendre (la page notée est la dernière réussie)', async () => {
  const notees: number[] = [];
  const r = await parcourirPages(
    4,
    async (p) => (p === 6 ? { erreur: 'Wahoo demande de patienter', suite: false, page: p } : { erreur: '', suite: true, page: p + 1 }),
    async (p) => void notees.push(p),
  );
  assert.equal(r.erreur, 'Wahoo demande de patienter');
  assert.deepEqual(notees, [5, 6]);
  assert.equal(r.etapes, 2);
});

test('le nombre de pages est borné', async () => {
  let appels = 0;
  await parcourirPages(1, async (p) => (appels++, { erreur: '', suite: true, page: p + 1 }), async () => {}, undefined, 4, 7);
  assert.equal(appels, 7);
});
