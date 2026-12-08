import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ActiviteBilan } from '../../src/data/bilan/bilan.ts';
import { activitesTout, anneesDuDebut, cumulContinu, moyennesParJourSemaineTout, regulariteSemaines, valeursParAnnee, valeursParMoisTout } from '../../src/data/bilan/tout.ts';

// Bilan, période « Tout » : l'historique entier au lieu d'une année.
const maintenant = new Date(2026, 2, 18, 12); // mercredi 18 mars 2026
const act = (iso: string, km: number, extra: Partial<ActiviteBilan> = {}): ActiviteBilan => ({
  id: iso, name: iso, iso, sport: 'course', famille: 'course', duree_min: 60, distance_km: km, d_plus: 0, tss: 0, ...extra,
});
const acts = [act('2024-05-06', 10), act('2024-05-20', 5), act('2025-01-02', 8), act('2026-03-16', 12), act('2026-03-30', 99)];

test('activitesTout : tout jusqu\'à aujourd\'hui, rien du futur ni d\'avant 2000', () => {
  assert.equal(activitesTout([...acts, act('1970-01-01', 3)], maintenant).length, 4);
});

test('anneesDuDebut et valeursParAnnee : une valeur par année, de la première à l\'année en cours', () => {
  const t = activitesTout(acts, maintenant);
  const annees = anneesDuDebut(t, maintenant);
  assert.deepEqual(annees, [2024, 2025, 2026]);
  assert.deepEqual(valeursParAnnee(t, annees, 'distance_km'), [15, 8, 12]);
});

test('valeursParMoisTout : un mois après l\'autre jusqu\'au mois en cours', () => {
  const t = activitesTout(acts, maintenant);
  const { mois, valeurs } = valeursParMoisTout(t, [2024, 2025, 2026], 'distance_km', maintenant);
  assert.equal(valeurs.length, 27); // janvier 2024 → mars 2026
  assert.deepEqual(mois[26], { annee: 2026, mois: 2 });
  assert.equal(valeurs[4], 15); // mai 2024
  assert.equal(valeurs[12], 8); // janvier 2025
  assert.equal(valeurs[26], 12);
});

test('cumulContinu : la courbe ne descend jamais et finit sur le total', () => {
  const t = activitesTout(acts, maintenant);
  const { dates, valeurs } = cumulContinu(t, 'distance_km', maintenant);
  assert.equal(valeurs[valeurs.length - 1], 35);
  assert.equal(dates[dates.length - 1], '2026-03-18');
  assert.ok(valeurs.every((v, i) => i === 0 || v >= valeurs[i - 1]));
  assert.deepEqual(cumulContinu([], 'distance_km', maintenant), { dates: [], valeurs: [] });
});

test('moyennesParJourSemaineTout : le total d\'un jour divisé par le nombre de ces jours depuis la première séance', () => {
  const t = [act('2026-03-02', 10), act('2026-03-09', 10)]; // deux lundis
  const m = moyennesParJourSemaineTout(t, 'distance_km', maintenant);
  // du lundi 2 au mercredi 18 mars : 3 lundis (2, 9, 16)
  assert.equal(Math.round(m[0] * 100) / 100, 6.67);
  assert.equal(m[1], 0);
});

test('regulariteSemaines : une case par lundi, les semaines hors période sont vides, les séries comptent des semaines', () => {
  const t = activitesTout(acts, maintenant);
  const r = regulariteSemaines(t, [2024, 2025, 2026], maintenant);
  assert.equal(r.lignes.length, 3);
  assert.ok(r.lignes.every((l) => l.cases.length === 53));
  const l2024 = r.lignes[0];
  assert.equal(l2024.actives, 3); // semaines du 6 et du 20 mai, et celle du lundi 30 décembre (le 2 janvier 2025 y tombe : une semaine est rangée selon son lundi)
  const mai = l2024.cases.find((c) => c.iso === '2024-05-06');
  assert.equal(mai?.seances, 1);
  assert.equal(mai?.famille, 'course');
  assert.equal(l2024.cases.find((c) => c.iso === '2024-01-01')?.vide, true); // avant la première séance
  assert.equal(r.lignes[2].cases.find((c) => c.iso === '2026-03-23')?.vide, true); // à venir
  assert.equal(r.semainesActives, 4);
  assert.equal(r.serieRecord, 1);
  assert.equal(r.serieEnCours, 1); // la semaine du 16 mars
});
