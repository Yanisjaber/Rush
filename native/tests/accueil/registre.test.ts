import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compositionAuto, compositionSport, composerOnglet, estPertinent, existe, normaliserListe, LISTES_PAR_DEFAUT, ONGLETS_PERSONNALISABLES, ORDRE_ONGLET, TAILLES, TAILLES_ONGLET, WIDGETS } from '../../src/data/accueil/registre.ts';
import { decouper, regrouper, sectionDe } from '../../src/data/accueil/sections.ts';
import { construireContexte } from '../../src/data/accueil/contexte.ts';
import { donneesDemoAccueil } from '../fixtures-demo/accueil-demo.ts';

test('existe : seuls les vrais widgets, pas les propriétés héritées', () => {
  assert.equal(existe('objectif'), true);
  assert.equal(existe('constructor'), false);
  assert.equal(existe('__proto__'), false);
  assert.equal(existe(null), false);
  assert.equal(existe(42), false);
});

test('registre : 50 widgets, chacun avec une taille par défaut permise', () => {
  const ids = Object.keys(WIDGETS);
  assert.equal(ids.length, 50);
  for (const id of ids) {
    const d = (WIDGETS as Record<string, { tailles: readonly string[]; taille: string }>)[id];
    assert.ok(d.tailles.includes(d.taille), id);
  }
});

test('estPertinent : un widget « tous sports » l\'est toujours, un widget de sport seulement pour ce sport', () => {
  assert.equal(estPertinent('forme', []), true);
  assert.equal(estPertinent('predictions', ['course']), true);
  assert.equal(estPertinent('predictions', ['velo']), false);
  assert.equal(estPertinent('inconnu', ['course']), false);
});

const ids = (familles: string[]) => compositionSport(familles).map((w) => w.id);
const nbTuiles = (familles: string[]) => compositionSport(familles).filter((w) => w.taille === 's').length;

test('compositionAuto : l\'écran « Tous » est le même pour tout le monde, quels que soient les sports', () => {
  // Rangé par section : chiffres clés, aujourd'hui et à venir, la semaine, forme et charge (les deux S vont ensemble)
  const attendu = [['chiffrescles', 'xs'], ['aujourdhui', 'xs'], ['objectif', 'm'], ['semaine', 'm'], ['regularite', 'm'], ['dernieres', 'xs'], ['charge', 's'], ['forme', 's']];
  for (const familles of [[], ['course'], ['velo', 'natation'], ['muscu', 'hyrox'], ['aviron']]) {
    assert.deepEqual(compositionAuto(familles).map((w) => [w.id, w.taille]), attendu, familles.join());
  }
  for (const w of compositionAuto()) assert.ok((WIDGETS as Record<string, { tailles: readonly string[] }>)[w.id].tailles.includes(w.taille), w.id);
});

test('compositionAuto : chaque appel renvoie une copie (modifier l\'écran ne change pas la base)', () => {
  compositionAuto()[0].taille = 'l';
  assert.equal(compositionAuto()[0].taille, 'xs');
});

test('compositionSport : rangée par section, la semaine et la forme présentes, jamais de doublon, aucune tuile seule dans sa section', () => {
  for (const familles of [[], ['course'], ['velo'], ['natation'], ['muscu'], ['course', 'natation'], ['course', 'velo', 'muscu', 'hyrox', 'natation'], ['triathlon']]) {
    const compo = compositionSport(familles);
    const liste = compo.map((w) => w.id);
    assert.equal(sectionDe(liste[0]), 'avenir', `${familles.join()} : on commence par aujourd'hui et à venir`);
    assert.ok(liste.includes('semaine') && liste.includes('dernieres'), familles.join());
    assert.deepEqual(liste, regrouper(compo).map((w) => w.id), `${familles.join()} : déjà rangée par section`);
    assert.equal(new Set(liste).size, liste.length, `doublon pour ${familles.join()}`);
    for (const s of decouper(compo)) assert.ok(s.seuls.every((seul) => !seul), `une tuile seule dans « ${s.section.cle} » pour ${familles.join()}`);
  }
});

test('compositionSport : un coureur qui nage voit ses widgets de course et de natation, ni puissance ni muscu', () => {
  const liste = ids(['course', 'natation']);
  for (const voulu of ['predictions', 'efficacite', 'natvolume', 'natallure', 'volume']) assert.ok(liste.includes(voulu), voulu);
  for (const interdit of ['puissance', 'tonnage', 'records', 'seancedujour', 'hyroxallure']) assert.equal(liste.includes(interdit), false, interdit);
});

test('compositionSport : un cycliste n\'a ni prédiction de course ni natation', () => {
  const liste = ids(['velo']);
  assert.ok(liste.includes('puissance'));
  for (const interdit of ['predictions', 'efficacite', 'meilleures', 'natvolume', 'tonnage']) assert.equal(liste.includes(interdit), false, interdit);
});

test('compositionSport : la muscu seule a sa séance du jour, son tonnage, sa charge de muscu et pas de « À venir » en double', () => {
  const liste = ids(['muscu']);
  for (const voulu of ['seancedujour', 'tonnage', 'records', 'groupes', 'chargemuscu']) assert.ok(liste.includes(voulu), voulu);
  assert.equal(liste.includes('charge'), false);
  assert.equal(liste.includes('avenir'), false);
});

test('compositionSport : un seul sport a toute la place, trois sports ou plus n\'en ont qu\'un widget chacun', () => {
  assert.ok(ids(['course']).includes('meilleures'));
  const multi = ids(['course', 'natation', 'velo']);
  assert.ok(multi.includes('predictions') && multi.includes('natvolume') && multi.includes('puissance'));
  assert.equal(multi.includes('efficacite'), false);
  assert.equal(multi.includes('natallure'), false);
});

test('compositionSport : plusieurs sports cochés donnent la part de chacun', () => {
  const trois = ids(['course', 'velo', 'natation']);
  assert.ok(trois.includes('predictions') && trois.includes('puissance') && trois.includes('natvolume'));
});

test('compositionSport : un sport sans widget propre (aviron, ski…) reçoit le socle', () => {
  assert.deepEqual(ids(['aviron']), ids([]));
  assert.deepEqual(ids([]).slice(0, 3), ['avenir', 'objectif', 'semaine']);
});

test('compositionSport : chaque taille donnée est permise pour le widget', () => {
  for (const familles of [['course', 'muscu'], ['hyrox'], ['natation', 'velo']]) {
    for (const w of compositionSport(familles)) assert.ok((WIDGETS as Record<string, { tailles: readonly string[] }>)[w.id].tailles.includes(w.taille), `${w.id} ${w.taille}`);
  }
});

test('composerOnglet : Muscu et Hyrox ont leur composition fixe, en gardant la taille choisie', () => {
  const auto = compositionAuto(['muscu', 'hyrox']);
  assert.deepEqual(composerOnglet(auto, 'muscu').map((w) => w.id), [...ORDRE_ONGLET.muscu]);
  // Muscu : les tailles par défaut sont celles de TAILLES_ONGLET, même si « Tous » en a d'autres
  // Les tailles sont celles de TAILLES_ONGLET ; seule une tuile S restée seule dans sa section passe en M
  composerOnglet(auto, 'muscu').forEach((w, i) => {
    const voulue = TAILLES_ONGLET.muscu[ORDRE_ONGLET.muscu[i]];
    assert.ok(w.taille === voulue || (voulue === 's' && w.taille === 'm'), `${w.id} : ${w.taille} au lieu de ${voulue}`);
  });
  // Hyrox : les mêmes widgets, rangés par section
  const hyrox = composerOnglet(auto, 'hyrox').map((w) => w.id);
  assert.deepEqual([...hyrox].sort(), [...ORDRE_ONGLET.hyrox].sort());
  assert.deepEqual(hyrox, regrouper(hyrox.map((id) => ({ id }))).map((w) => w.id));
});

test('composerOnglet : un sport sans onglet à lui (aviron) met l\'objectif en premier, puis les widgets valables pour tous', () => {
  const ids = composerOnglet(compositionSport(['course', 'velo']), 'aviron').map((w) => w.id);
  assert.equal(ids[0], 'objectif');
  assert.ok(ids.includes('forme') && ids.includes('dernieres'));
  assert.equal(ids.includes('predictions') || ids.includes('puissance'), false, 'aucun widget d\'un autre sport');
});

test('estPertinent : Autres voit les widgets de ski de fond, Course et Vélo non', () => {
  assert.ok(estPertinent('skisurfaces', ['autre']) && estPertinent('charge', ['autre']));
  assert.equal(estPertinent('skisurfaces', ['course']), false);
  assert.equal(estPertinent('predictions', ['autre']), false);
});

test('estPertinent : un widget convient à un des sports de la liste', () => {
  for (const id of ['natvolume', 'puissance', 'predictions']) assert.ok(estPertinent(id, ['natation', 'velo', 'course']), id);
  assert.equal(estPertinent('natvolume', ['velo', 'course']), false);
  assert.equal(estPertinent('triequilibre', ['natation', 'velo', 'course']), false); // les widgets de triathlon n'existent plus
});

test('LISTES_PAR_DEFAUT : chaque liste ne contient que des widgets du sport ou pour tous, des tailles permises, sans doublon', () => {
  for (const [sport, liste] of Object.entries(LISTES_PAR_DEFAUT)) {
    assert.equal(new Set(liste.map((w) => w.id)).size, liste.length, sport);
    for (const w of liste) {
      assert.ok(estPertinent(w.id, [sport]), `${sport} : ${w.id}`);
      assert.ok((WIDGETS as Record<string, { tailles: readonly string[] }>)[w.id].tailles.includes(w.taille), `${sport} : ${w.id} ${w.taille}`);
    }
  }
  // Une copie à chaque appel : modifier le résultat ne change pas la liste par défaut
  composerOnglet([], 'course')[0].taille = 'xs';
  assert.equal(LISTES_PAR_DEFAUT.course[0].taille, 'm');
});

test('TAILLES_ONGLET : chaque onglet fixe donne une taille permise à tous ses widgets', () => {
  for (const sport of ['muscu', 'hyrox']) {
    assert.deepEqual(Object.keys(TAILLES_ONGLET[sport]).sort(), [...ORDRE_ONGLET[sport]].sort(), sport);
    for (const id of ORDRE_ONGLET[sport]) assert.ok((WIDGETS as Record<string, { tailles: readonly string[] }>)[id].tailles.includes(TAILLES_ONGLET[sport][id]), `${sport} : ${id}`);
  }
});

test('Toutes les dispositions par défaut : les tuiles S vont par deux (aucune ne reste seule sur sa ligne)', () => {
  for (const sport of ['muscu', 'hyrox', ...Object.keys(LISTES_PAR_DEFAUT)]) {
    const tailles = composerOnglet([], sport).map((w) => w.taille);
    let suite = 0;
    for (const t of [...tailles, 'm']) {
      if (t === 's') suite++;
      else {
        assert.equal(suite % 2, 0, `${sport} : une suite de tuiles S doit être paire`);
        suite = 0;
      }
    }
  }
});

test('construireContexte : « Tous » ne filtre rien, un sport filtre séances et séances prévues', () => {
  const donnees = donneesDemoAccueil(new Date(2026, 9, 19));
  const tout = construireContexte(donnees, 'tout');
  assert.equal(tout.seances.length, donnees.seances.length);
  const course = construireContexte(donnees, 'course');
  assert.ok(course.seances.length > 0 && course.seances.length < donnees.seances.length);
  assert.ok(course.seances.every((s) => s.sport === 'Run'));
  assert.equal(course.toutesSeances.length, donnees.seances.length); // les calculs globaux gardent tout
  assert.ok(course.planifiees.every((p) => p.sport === 'Run'));
  assert.equal(course.hrMax, 196);
  assert.equal(course.filtre, 'course');
  assert.equal(course.hyrox.tests.length, 15);
  assert.equal(course.force.programmes.length, 3);
});

test('tailles : chaque widget a les quatre tailles, et chaque taille a sa hauteur fixe', async () => {
  const { HAUTEURS } = await import('../../src/components/ui/taille.ts');
  for (const [id, d] of Object.entries(WIDGETS)) assert.deepEqual([...(d as { tailles: readonly string[] }).tailles], ['xs', 's', 'm', 'l'], id);
  assert.deepEqual(Object.keys(TAILLES), ['xs', 's', 'm', 'l']);
  assert.deepEqual(Object.keys(HAUTEURS), ['xs', 's', 'm', 'l']);
  assert.ok(HAUTEURS.xs < HAUTEURS.s && HAUTEURS.s <= HAUTEURS.m && HAUTEURS.m < HAUTEURS.l);
});

test("normaliserListe : l'ancienne taille xl devient l, une taille inconnue revient à celle par défaut", () => {
  const r = normaliserListe([{ id: 'charge', taille: 'xl' }, { id: 'forme', taille: 'geant' }, { id: 'volume', taille: 'xs' }]);
  assert.deepEqual(r, [{ id: 'charge', taille: 'l' }, { id: 'forme', taille: WIDGETS.forme.taille }, { id: 'volume', taille: 'xs' }]);
});
