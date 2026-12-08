import assert from 'node:assert/strict';
import test from 'node:test';
import { dansTranche, lignesDepuisJours, MESURES_JOUR, MESURES_VOLUMINEUSES, tranchesAnnuelles } from '../../src/data/sante/apple-jours.ts';
import { lignesDepuisApple, nuitsDepuisSommeil, PHASE_SOMMEIL as P } from '../../src/data/sante/apple-sante.ts';
import { defMesure } from '../../src/data/sante/sante-catalogue.ts';

const mesure = (id: string) => {
  const m = MESURES_JOUR.find((x) => x.id === `HKQuantityTypeIdentifier${id}`);
  assert.ok(m, id);
  return m;
};

test('chaque mesure importée par jour existe dans le catalogue (sinon ses lignes seraient refusées)', () => {
  for (const m of MESURES_JOUR) for (const s of m.sorties) assert.ok(defMesure(s.metric), s.metric);
});

test('aucune mesure du jour ne s\'écrit deux fois au même endroit', () => {
  const cles = MESURES_JOUR.flatMap((m) => m.sorties.map((s) => s.metric));
  assert.equal(new Set(cles).size, cles.length);
});

test('les pas : une ligne par jour, un jour à zéro n\'est pas écrit', () => {
  const l = lignesDepuisJours(mesure('StepCount'), [
    { debut: new Date(2026, 0, 5), cumul: 8421 },
    { debut: new Date(2026, 0, 6), cumul: 0 },
    { debut: new Date(2026, 0, 7) },
  ]);
  assert.deepEqual(l, [{ date: '2026-01-05', metric: 'pas_jour', value: 8421, source: 'apple_sante' }]);
});

test('la fréquence cardiaque du jour : moyenne, minimum et maximum en trois lignes', () => {
  const l = lignesDepuisJours(mesure('HeartRate'), [{ debut: new Date(2026, 0, 5), moyenne: 71.4, minimum: 44, maximum: 172 }]);
  assert.deepEqual(
    l.map((x) => [x.metric, x.value]),
    [
      ['fc_moy_jour', 71],
      ['fc_min_jour', 44],
      ['fc_max_jour', 172],
    ],
  );
});

test("l'eau passe des millilitres aux litres", () => {
  const l = lignesDepuisJours(mesure('DietaryWater'), [{ debut: new Date(2026, 0, 5), cumul: 2300 }]);
  assert.equal(l[0].metric, 'eau_l');
  assert.equal(l[0].value, 2.3);
});

test('une valeur absurde est écartée plutôt qu\'écrite', () => {
  assert.deepEqual(lignesDepuisJours(mesure('HeartRate'), [{ debut: new Date(2026, 0, 5), moyenne: 999, minimum: 5, maximum: 300 }]), []);
  assert.deepEqual(lignesDepuisJours(mesure('StepCount'), [{ debut: new Date(2026, 0, 5), cumul: Number.NaN }]), []);
});

test('les totaux de chaque jour sont exclus du chargement de l\'écran santé, pas les mesures saisies ou le corps', () => {
  for (const cle of ['pas_jour', 'fc_moy_jour', 'temp_poignet_c', 'energie_active_kcal']) assert.ok(MESURES_VOLUMINEUSES.includes(cle), cle);
  for (const cle of ['poids_kg', 'sommeil_total_min', 'tension_sys', 'calories_kcal', 'eau_l', 'tour_taille_cm']) assert.ok(!MESURES_VOLUMINEUSES.includes(cle), cle);
});

test('les tranches annuelles : une année civile, avec un jour de marge de chaque côté pour les nuits', () => {
  const t = tranchesAnnuelles(2019, 2021);
  assert.deepEqual(
    t.map((x) => x.annee),
    [2019, 2020, 2021],
  );
  assert.equal(t[1].de, '2020-01-01');
  assert.equal(t[1].a, '2020-12-31');
  assert.equal(t[1].anneeDebut.getTime(), new Date(2020, 0, 1).getTime());
  assert.equal(t[1].anneeFin.getTime(), new Date(2021, 0, 1).getTime());
  assert.ok(t[1].lectureDebut < t[1].anneeDebut && t[1].lectureFin > t[1].anneeFin);
  assert.deepEqual(tranchesAnnuelles(2026, 2025), []);
});

test('une nuit à cheval sur le 31 décembre est écrite une seule fois, par la tranche de l\'année du réveil, avec ses vraies minutes', () => {
  // Nuit du 31 déc. 2024 (23 h) au 1er janv. 2025 (7 h) : 480 min
  const sommeil = [
    { value: P.leger, startDate: new Date(2024, 11, 31, 23), endDate: new Date(2025, 0, 1, 3) },
    { value: P.profond, startDate: new Date(2025, 0, 1, 3), endDate: new Date(2025, 0, 1, 7) },
  ];
  const [t2024, t2025] = tranchesAnnuelles(2024, 2025);
  // Chaque tranche lit l'échantillon qui la touche (marge comprise), la nuit n'est complète que pour la tranche 2025
  const lues = (t: typeof t2024) => sommeil.filter((e) => e.endDate > t.lectureDebut && e.startDate < t.lectureFin);
  const en2024 = dansTranche(lignesDepuisApple({ sommeil: lues(t2024) }), t2024);
  const en2025 = dansTranche(lignesDepuisApple({ sommeil: lues(t2025) }), t2025);
  assert.equal(en2024.length, 0);
  assert.equal(en2025.find((l) => l.metric === 'sommeil_total_min')?.value, 480);
  assert.equal(en2025.find((l) => l.metric === 'sommeil_total_min')?.date, '2025-01-01');
  assert.equal(nuitsDepuisSommeil(sommeil).length, 1);
});

test('la marge de lecture couvre la veille du 1er janvier (la nuit du 1er janvier commence le 31 décembre)', () => {
  const [t] = tranchesAnnuelles(2025, 2025);
  assert.ok(t.lectureDebut <= new Date(2024, 11, 30, 23));
});
