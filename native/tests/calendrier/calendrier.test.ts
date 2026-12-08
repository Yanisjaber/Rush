import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bornesGrille, chargeJour, chargeSeance, decalerMois, grilleMois, jourAffiche, jourVide, chiffresSemaine, kmJour, nomJour, profilSemaine, resumeSemaine, secondesJour, teinteJour, titreMois, compositionJour, assemblerDonnees, avertissementLimite } from '../../src/data/calendrier/calendrier.ts';
import { couleurNote, libelleNote, notesDuJour } from '../../src/data/calendrier/annotations.ts';
import { annotationsDemo, donneesDemo } from '../fixtures-demo/demo.ts';
import type { Note, Prevue, Seance } from '../../src/data/types.ts';

const auj = new Date(2026, 9, 19); // lundi 19 octobre 2026

test('titreMois : mois en français et année', () => {
  assert.equal(titreMois(2026, 9), 'octobre 2026');
  assert.equal(titreMois(2026, 1), 'février 2026');
  assert.equal(titreMois(2027, 11), 'décembre 2027');
});

test('decalerMois : passe d\'une année à l\'autre dans les deux sens', () => {
  assert.deepEqual(decalerMois(2026, 11, 1), { annee: 2027, mois: 0 });
  assert.deepEqual(decalerMois(2026, 0, -1), { annee: 2025, mois: 11 });
  assert.deepEqual(decalerMois(2026, 5, 1), { annee: 2026, mois: 6 });
});

test('bornesGrille : de lundi à dimanche, en débordant sur les mois voisins', () => {
  // octobre 2026 : le 1er est un jeudi, le 31 un samedi
  assert.deepEqual(bornesGrille(2026, 9), { debut: '2026-09-28', fin: '2026-11-01' });
  // février 2027 : le 1er est un lundi, le 28 un dimanche : pile 4 semaines
  assert.deepEqual(bornesGrille(2027, 1), { debut: '2027-02-01', fin: '2027-02-28' });
});

test('grilleMois : des semaines de 7 jours, de lundi à dimanche, aujourd\'hui marqué', () => {
  const g = grilleMois(2026, 9, {}, auj);
  assert.equal(g.titre, 'octobre 2026');
  assert.ok(g.semaines.every((s) => s.length === 7));
  assert.equal(g.semaines.length, 5);
  assert.equal(g.semaines[0][0].iso, '2026-09-28');
  assert.equal(g.semaines[0][0].dansMois, false);
  const aujourdhui = g.semaines.flat().filter((j) => j.aujourdhui);
  assert.equal(aujourdhui.length, 1);
  assert.equal(aujourdhui[0].iso, '2026-10-19');
  assert.equal(aujourdhui[0].futur, false);
  assert.equal(g.semaines.flat().find((j) => j.iso === '2026-10-20')?.futur, true);
});

test('grilleMois : une séance prévue dont la date est passée disparaît, celle d\'aujourd\'hui et du futur restent', () => {
  const passee = { id: 'p1', date: '2026-10-10', sport: 'Run' } as Prevue;
  const dujour = { id: 'p2', date: '2026-10-19', sport: 'Run' } as Prevue;
  const future = { id: 'p3', date: '2026-10-22', sport: 'Run' } as Prevue;
  const g = grilleMois(2026, 9, { planifiees: [passee, dujour, future] }, new Date('2026-10-19T12:00:00'));
  const jour = (iso: string) => g.semaines.flat().find((j) => j.iso === iso)!;
  assert.equal(jour('2026-10-10').planifiees.length, 0);
  assert.equal(jour('2026-10-19').planifiees.length, 1);
  assert.equal(jour('2026-10-22').planifiees.length, 1);
});

test('grilleMois : range séances, séances prévues, objectifs, notes et repos dans le bon jour', () => {
  const seance = { id: 's', sport: 'Run', start_date_local: '2026-10-14T18:00:00+00:00' } as Seance;
  const prevue = { id: 'p', date: '2026-10-21', sport: 'Ride' } as Prevue;
  const objectif = { id: 'o', date: '2026-10-25', sport: 'Run' } as Prevue;
  const note = { id: 'n', type: 'texte', text: 'x', color: null, from_date: '2026-10-10', to_date: '2026-10-12' } as Note;
  const g = grilleMois(2026, 9, { seances: [seance], planifiees: [prevue], objectifs: [objectif], notes: [note], repos: ['2026-10-05', { iso_date: '2026-10-06' }] }, auj);
  const jour = (iso: string) => g.semaines.flat().find((j) => j.iso === iso)!;
  assert.equal(jour('2026-10-14').seances.length, 1);
  assert.equal(jour('2026-10-21').planifiees.length, 1);
  assert.equal(jour('2026-10-25').objectifs.length, 1);
  assert.equal(jour('2026-10-11').notes.length, 1); // la note couvre trois jours
  assert.equal(jour('2026-10-13').notes.length, 0);
  assert.equal(jour('2026-10-05').repos, true);
  assert.equal(jour('2026-10-06').repos, true);
  assert.equal(jour('2026-10-07').repos, false);
});

test('grilleMois : fonctionne sur les 36 mois autour d\'aujourd\'hui, sans semaine hors du mois', () => {
  for (let annee = 2025; annee <= 2027; annee++) {
    for (let mois = 0; mois < 12; mois++) {
      const g = grilleMois(annee, mois, {}, auj);
      assert.ok(g.semaines.length >= 4 && g.semaines.length <= 6, `${annee}-${mois}`);
      assert.ok(g.semaines.every((s) => s.some((j) => j.dansMois)), `${annee}-${mois} : une semaine entièrement hors du mois`);
      assert.equal(g.semaines.flat().filter((j) => j.dansMois).length, new Date(annee, mois + 1, 0).getDate());
    }
  }
});

test('jourVide et jourAffiche : les jours vides sont masqués, sauf aujourd\'hui ; hors du mois, seulement avec une séance', () => {
  const g = grilleMois(2026, 9, { seances: [{ id: 's', sport: 'Run', start_date_local: '2026-09-30T18:00:00+00:00' } as Seance], repos: ['2026-09-29'] }, auj);
  const jour = (iso: string) => g.semaines.flat().find((j) => j.iso === iso)!;
  assert.equal(jourVide(jour('2026-10-07')), true);
  assert.equal(jourAffiche(jour('2026-10-07')), false);
  assert.equal(jourAffiche(jour('2026-10-19')), true); // aujourd'hui, même vide
  assert.equal(jourAffiche(jour('2026-09-30')), true); // hors du mois mais avec une séance
  assert.equal(jourAffiche(jour('2026-09-29')), false); // hors du mois, seulement un repos
});

test('nomJour : lundi à dimanche', () => {
  assert.equal(nomJour('2026-10-19'), 'Lun');
  assert.equal(nomJour('2026-10-25'), 'Dim');
  assert.equal(nomJour('2026-10-22'), 'Jeu');
});

test('notesDuJour, couleurNote, libelleNote', () => {
  const notes = [{ id: 'a', type: 'texte', text: 'Mot', color: '#60a5fa', from_date: '2026-10-02', to_date: '2026-10-05' }] as Note[];
  assert.equal(notesDuJour(notes, '2026-10-02').length, 1);
  assert.equal(notesDuJour(notes, '2026-10-05').length, 1);
  assert.equal(notesDuJour(notes, '2026-10-06').length, 0);
  assert.deepEqual(notesDuJour(null, '2026-10-02'), []);
  assert.equal(couleurNote('#fb923c'), '#fb923c');
  assert.equal(couleurNote('rouge'), '#60a5fa'); // une couleur venue de la base n'est utilisée que si c'est un #rrggbb
  assert.equal(couleurNote(null), '#60a5fa');
  assert.equal(couleurNote('url(javascript:1)'), '#60a5fa');
  assert.equal(libelleNote({ type: 'blessure', text: null }), 'Blessure');
  assert.equal(libelleNote({ type: 'texte', text: 'Mot' }), 'Mot');
  assert.equal(libelleNote({ type: 'texte', text: null }), 'Note');
});

test('démo : octobre 2026 contient des séances, la blessure et deux repos', () => {
  const d = donneesDemo(auj);
  const a = annotationsDemo(auj);
  const g = grilleMois(2026, 9, { seances: d.seances, planifiees: d.planifiees.filter((p) => p.category !== 'competition'), notes: a.notes, repos: a.repos }, auj);
  const jours = g.semaines.flat();
  assert.ok(jours.some((j) => j.seances.length));
  assert.ok(jours.some((j) => j.notes.length));
  assert.equal(jours.filter((j) => j.repos).length, 2);
});

const seanceCal = (id: string, jour: string, sport: string, minutes: number, tss: number | null): Seance => ({
  id, name: id, sport, start_date_local: `${jour}T08:00:00`, moving_time: minutes * 60, distance_km: null,
  total_elevation_gain: null, avg_heartrate: null, ftp_at_time: null, avg_watts: null, np: null, tss, category: 'workout',
});
const prevueCal = (id: string, jour: string, minutes: number | null): Prevue => ({ id, name: id, date: jour, sport: 'Run', duration: minutes, tss: null, category: 'entrainement', km: null });
const jourDe = (g: ReturnType<typeof grilleMois>, iso: string) => g.semaines.flat().find((j) => j.iso === iso)!;

test('chargeSeance : les points de la séance, sinon une estimation par la durée', () => {
  assert.equal(chargeSeance(seanceCal('a', '2026-10-14', 'Run', 60, 70)), 70);
  assert.equal(chargeSeance(seanceCal('b', '2026-10-14', 'Run', 60, null)), 49); // la même estimation que le formulaire (effort 5 par défaut)
  assert.equal(chargeSeance({ ...seanceCal('c', '2026-10-14', 'Run', 60, null), rpe: 8 }), 72); // et l'effort ressenti compte
});

test('teinteJour : la couleur du sport de la séance la plus chargée, la force selon la charge du jour ; rien sans séance faite', () => {
  const g = grilleMois(2026, 9, {
    seances: [seanceCal('muscu', '2026-10-14', 'WeightTraining', 60, 30), seanceCal('velo', '2026-10-14', 'Ride', 90, 120), seanceCal('course', '2026-10-15', 'Run', 40, 45)],
    planifiees: [prevueCal('p', '2026-10-16', 50)],
  }, auj);
  const t = teinteJour(jourDe(g, '2026-10-14'));
  assert.equal(t?.famille, 'velo');
  assert.equal(t?.force, 1); // 150 points : une grosse journée
  assert.equal(teinteJour(jourDe(g, '2026-10-15'))?.force, 0.3);
  assert.equal(teinteJour(jourDe(g, '2026-10-16')), null); // une séance seulement prévue ne teinte pas
  assert.equal(teinteJour(jourDe(g, '2026-10-17')), null);
});

test('resumeSemaine : le temps fait, le temps prévu et la charge de la semaine', () => {
  const g = grilleMois(2026, 9, {
    seances: [seanceCal('a', '2026-10-19', 'Run', 60, 70), seanceCal('b', '2026-10-21', 'Ride', 90, null)],
    planifiees: [prevueCal('p1', '2026-10-23', 55), prevueCal('p2', '2026-10-24', 180), prevueCal('p3', '2026-10-25', null)],
  }, auj);
  const semaine = g.semaines.find((s) => s.some((j) => j.iso === '2026-10-19'))!;
  assert.deepEqual(resumeSemaine(semaine), { faites: 150 * 60, prevues: 235 * 60, charge: 143 }); // 70 + 73 (90 min estimées)
  assert.equal(chargeJour(jourDe(g, '2026-10-19')), 70);
  // Une semaine sans rien : des zéros
  assert.deepEqual(resumeSemaine(g.semaines[0]), { faites: 0, prevues: 0, charge: 0 });
});

test('profilSemaine : une barre par jour, à la hauteur du temps (fait + prévu), de la couleur du sport qui prend le plus de temps', () => {
  const g = grilleMois(2026, 9, {
    seances: [seanceCal('court', '2026-10-19', 'Run', 30, 20), seanceCal('long', '2026-10-19', 'Ride', 90, 60), seanceCal('c', '2026-10-21', 'Run', 40, 35)],
    planifiees: [prevueCal('p1', '2026-10-21', 54), prevueCal('p2', '2026-10-23', 40), prevueCal('p3', '2026-10-23', 90)],
  }, auj);
  const semaine = g.semaines.find((s) => s.some((j) => j.iso === '2026-10-19'))!;
  const p = profilSemaine(semaine);
  assert.equal(p.length, 7);
  assert.deepEqual(p[0], { iso: '2026-10-19', secondes: 120 * 60, famille: 'velo', fait: true }); // le vélo (90 min) l'emporte sur la course (30 min)
  assert.deepEqual(p[1], { iso: '2026-10-20', secondes: 0, famille: null, fait: false });
  assert.deepEqual(p[2], { iso: '2026-10-21', secondes: 94 * 60, famille: 'course', fait: true }); // le fait (course) passe avant le prévu
  assert.deepEqual(p[4], { iso: '2026-10-23', secondes: 130 * 60, famille: 'course', fait: false }); // rien que du prévu : pâle ; la plus longue prévue est de la course (« Run »)
  assert.equal(secondesJour(semaine[0]), 120 * 60);
});

const avecDistance = (id: string, jour: string, sport: string, minutes: number, km: number | null, dPlus: number | null = null): Seance => ({ ...seanceCal(id, jour, sport, minutes, 40), distance_km: km, total_elevation_gain: dPlus });
const semaineDu = (g: ReturnType<typeof grilleMois>, iso: string) => g.semaines.find((s) => s.some((j) => j.iso === iso))!;

test('chiffresSemaine : sur « Tous », le temps seul', () => {
  const g = grilleMois(2026, 9, { seances: [avecDistance('a', '2026-10-19', 'Run', 60, 10.4), avecDistance('b', '2026-10-21', 'Ride', 90, 32)], planifiees: [prevueCal('p', '2026-10-24', 60)] }, auj);
  assert.deepEqual(chiffresSemaine(semaineDu(g, '2026-10-19'), 'tout', '2026-10-19'), { heures: 2.5, secondes: 9000, principale: null }); // semaine commencée : le fait seul (60 + 90 minutes)
});

test('chiffresSemaine : un sport montre son temps ET son info principale (kilomètres, séries), le fait seul dans une semaine commencée', () => {
  const g = grilleMois(2026, 9, {
    seances: [avecDistance('a', '2026-10-19', 'Run', 60, 10.4, 200), avecDistance('b', '2026-10-21', 'Run', 30, 5.15, 100)],
    planifiees: [{ ...prevueCal('p', '2026-10-24', 60), km: 12 }],
    series: [{ date: '2026-10-19' }, { date: '2026-10-19' }, { date: '2026-10-20' }],
  }, auj);
  const sem = semaineDu(g, '2026-10-19');
  assert.deepEqual(chiffresSemaine(sem, 'course', '2026-10-21'), { heures: 1.5, secondes: 5400, principale: { valeur: 15.6, unite: 'km' } }); // 10,4 + 5,15 = 15,55 (les 12 km prévus ne comptent pas)
  assert.deepEqual(chiffresSemaine(sem, 'muscu', '2026-10-21').principale, { valeur: 3, unite: 'series' });
  assert.equal(chiffresSemaine(sem, 'hyrox', '2026-10-21').principale, null); // Hyrox n'a pas de distance : le temps seul
  assert.deepEqual(chiffresSemaine(sem, 'aviron', '2026-10-21').principale, { valeur: 15.6, unite: 'km' }); // un sport sans règle : les kilomètres
});

test('chiffresSemaine : une info principale à zéro n\'est pas affichée ; une semaine vide a zéro heure', () => {
  const g = grilleMois(2026, 9, { seances: [seanceCal('m', '2026-10-19', 'WeightTraining', 60, 40)] }, auj);
  assert.deepEqual(chiffresSemaine(semaineDu(g, '2026-10-19'), 'muscu', '2026-10-19'), { heures: 1, secondes: 3600, principale: null }); // pas de série enregistrée
  assert.deepEqual(chiffresSemaine(g.semaines[0], 'course', '2026-10-19'), { heures: 0, secondes: 0, principale: null });
});


test('chiffresSemaine : en natation tout est en mètres (le fait seul dans une semaine commencée)', () => {
  const g = grilleMois(2026, 9, { seances: [avecDistance('a', '2026-10-19', 'Swim', 40, 2.4), avecDistance('b', '2026-10-21', 'Swim', 30, 1.55)], planifiees: [{ ...prevueCal('p', '2026-10-24', 45), km: 2, sport: 'Swim' }] }, auj);
  assert.deepEqual(chiffresSemaine(semaineDu(g, '2026-10-19'), 'natation', '2026-10-22').principale, { valeur: 3950, unite: 'm' }); // 2400 + 1550 (les 2000 prévus ne comptent pas)
});

test('chiffresSemaine : une semaine pas encore commencée montre le prévu, la semaine en cours (même un jour avant la fin) ne le montre pas', () => {
  const g = grilleMois(2026, 9, { planifiees: [{ ...prevueCal('p', '2026-10-27', 60), km: 12 }, { ...prevueCal('q', '2026-10-29', 30), km: 5 }] }, auj);
  const sem = semaineDu(g, '2026-10-27'); // du lundi 26 au dimanche 1er novembre
  assert.deepEqual(chiffresSemaine(sem, 'course', '2026-10-25'), { heures: 1.5, secondes: 5400, principale: { valeur: 17, unite: 'km' } }); // la veille du lundi : semaine à venir
  assert.deepEqual(chiffresSemaine(sem, 'course', '2026-10-26'), { heures: 0, secondes: 0, principale: null }); // le lundi : la semaine a commencé, rien de fait
});

test('compositionJour : le fait par sport (le plus long d\'abord) et le prévu', () => {
  const seance = (sport: string, min: number) => ({ sport, moving_time: min * 60 }) as never;
  const prevue = (min: number | null) => ({ duration: min }) as never;
  const c = compositionJour({ seances: [seance('Run', 40), seance('Ride', 70), seance('TrailRun', 20)], planifiees: [prevue(54), prevue(null), prevue(40)] });
  assert.equal(c.faitSec, 130 * 60);
  assert.equal(c.prevuSec, 94 * 60);
  assert.deepEqual(c.fait.map((x) => x.secondes), [70 * 60, 60 * 60]); // Cyclisme, puis la course (Run + TrailRun)
  assert.deepEqual(compositionJour({ seances: [], planifiees: [] }), { fait: [], faitSec: 0, prevuSec: 0 });
});

test('assemblerDonnees : une requête qui échoue garde les données déjà affichées', () => {
  const ok = <T,>(data: T) => ({ data, erreur: '' });
  const ko = { data: null, erreur: 'Impossible de charger.' };
  const seance = { id: 's1', sport: 'Run', start_date_local: '2026-10-05T08:00:00', moving_time: 1800 } as Seance;
  const course = { id: 'c1', name: 'Marathon', date: '2026-10-25', sport: 'Run', category: 'competition' } as Prevue;
  const seance2 = { id: 'p1', name: 'Sortie', date: '2026-10-07', sport: 'Run', category: 'entrainement' } as Prevue;
  const premier = assemblerDonnees(null, ok([seance]), ok([course, seance2]), ok({ notes: [], repos: ['2026-10-08'] }), ok([]), ok([]));
  assert.equal(premier.erreur, '');
  assert.equal(premier.donnees.objectifs.length, 1);
  assert.equal(premier.donnees.planifiees.length, 1);
  // Rechargement hors ligne : tout échoue, rien ne disparaît, l'erreur est signalée
  const rate = assemblerDonnees(premier.donnees, ko, ko, ko, ko, ko);
  assert.equal(rate.erreur, 'Impossible de charger.');
  assert.deepEqual(rate.donnees, premier.donnees);
  // Premier chargement qui échoue : rien à garder, la grille est vide
  const vide = assemblerDonnees(null, ko, ko, ko, ko, ko);
  assert.equal(vide.donnees.seances.length, 0);
  assert.equal(vide.erreur, 'Impossible de charger.');
  // Échec partiel : les séances sont à jour, les notes gardent l'ancien
  const partiel = assemblerDonnees(premier.donnees, ok([]), ok([]), ko, ok([]), ok([]));
  assert.equal(partiel.donnees.seances.length, 0);
  assert.deepEqual(partiel.donnees.repos, ['2026-10-08']);
});

test('grilleMois : une note dont la date porte une heure apparaît dès son premier jour', () => {
  const note = { id: 'n', type: 'texte', text: 'x', color: '#fff', from_date: '2026-10-05T00:00:00', to_date: '2026-10-06T00:00:00', details: null } as Note;
  const jours = grilleMois(2026, 9, { notes: [note] }, auj).semaines.flat().filter((j) => j.notes.length).map((j) => j.iso);
  assert.deepEqual(jours, ['2026-10-05', '2026-10-06']);
});

test('avertissementLimite : un message seulement quand la limite est atteinte', () => {
  assert.equal(avertissementLimite(999, 1000, 'séances'), '');
  assert.match(avertissementLimite(1000, 1000, 'séances'), /plus de séances/);
});
