import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  allureTexte, allureSParKm, avecGpsParDefaut, denivelePositif, distanceM, distanceTexte, distanceTotaleM, fluxEnregistres, ligneFin, lireMesureFc, nomParDefaut,
  octetsDepuisBase64, pointAcceptable, resumeDirect, vitesseKmh, zoneFc, type PointGps,
} from '../../src/data/sports/enregistrement-activite.ts';
import { verifierDonneesImport } from '../../src/data/calendrier/import-activite.ts';

const pt = (t: number, lat: number, lon: number, alt: number | null = null, precision: number | null = 5): PointGps => ({ t, lat, lon, alt, precision });

test('distance : un degré de latitude vaut environ 111 km', () => {
  const d = distanceM({ lat: 45, lon: 5 }, { lat: 46, lon: 5 });
  assert.ok(Math.abs(d - 111195) < 200, String(d));
  assert.equal(distanceM({ lat: 45, lon: 5 }, { lat: 45, lon: 5 }), 0);
});

test('GPS : un point flou, hors globe ou qui saute trop vite est refusé', () => {
  const a = pt(0, 45, 5);
  assert.equal(pointAcceptable(null, pt(0, 45, 5)), true);
  assert.equal(pointAcceptable(a, pt(5, 45.00005, 5)), true);
  assert.equal(pointAcceptable(a, pt(5, 45.00005, 5, null, 80)), false, 'précision de 80 m');
  assert.equal(pointAcceptable(a, pt(1, 46, 5)), false, '111 km en 1 s');
  assert.equal(pointAcceptable(a, pt(5, 91, 5)), false, 'latitude impossible');
  assert.equal(pointAcceptable(a, pt(0, 45.0001, 5)), false, 'même seconde');
});

test('distance totale, allure et vitesse', () => {
  const points = [pt(0, 45, 5), pt(60, 45.0009, 5), pt(120, 45.0018, 5)];
  const m = distanceTotaleM(points);
  assert.ok(Math.abs(m - 200) < 2, String(m));
  assert.equal(allureTexte(allureSParKm(1000, 302)), '5:02');
  assert.equal(allureTexte(allureSParKm(5, 100)), '–', 'pas de distance utile');
  assert.equal(allureTexte(2000), '–', 'à l’arrêt');
  assert.equal(Math.round((vitesseKmh(1000, 120) ?? 0) * 10) / 10, 30);
  assert.equal(distanceTexte(6420), '6,42');
});

test('dénivelé : le bruit sous 3 m ne compte pas, les vraies montées si', () => {
  assert.equal(denivelePositif([100, 101, 100, 102, 101]), 0);
  assert.equal(denivelePositif([100, 104, 108, 112]), 12);
  assert.equal(denivelePositif([100, 110, 100, 110]), 20);
  assert.equal(denivelePositif([null, 100, null, 105]), 5);
  assert.equal(denivelePositif([]), 0);
});

test('ceinture cardio : mesure sur 8 ou 16 bits, trames invalides refusées', () => {
  assert.equal(lireMesureFc(Uint8Array.from([0x00, 142])), 142);
  assert.equal(lireMesureFc(Uint8Array.from([0x01, 0x2c, 0x01])), null, '300 bpm n’a pas de sens');
  assert.equal(lireMesureFc(Uint8Array.from([0x01, 0x8e, 0x00])), 142);
  assert.equal(lireMesureFc(Uint8Array.from([0x00, 0])), null, 'ceinture mal posée');
  assert.equal(lireMesureFc(Uint8Array.from([0x00])), null);
  assert.equal(lireMesureFc(Uint8Array.from([0x01, 120])), null);
});

test('base64 vers octets', () => {
  assert.deepEqual([...octetsDepuisBase64('AI4=')], [0, 142]);
  assert.deepEqual([...octetsDepuisBase64('')], []);
});

test('zones de FC', () => {
  assert.equal(zoneFc(100, 190), 1);
  assert.equal(zoneFc(125, 190), 2);
  assert.equal(zoneFc(142, 190), 3);
  assert.equal(zoneFc(160, 190), 4);
  assert.equal(zoneFc(185, 190), 5);
  assert.equal(zoneFc(142), 3, 'FC max inconnue : 190');
});

test('sports avec GPS par défaut', () => {
  assert.equal(avecGpsParDefaut('Run'), true);
  assert.equal(avecGpsParDefaut('Ride'), true);
  assert.equal(avecGpsParDefaut('NordicSki'), true);
  assert.equal(avecGpsParDefaut('Other'), false);
  assert.equal(avecGpsParDefaut('Swim'), false);
});

test('résumé en direct', () => {
  const r = resumeDirect([pt(0, 45, 5, 100), pt(60, 45.0009, 5, 108)], [{ t: 1, bpm: 120 }, { t: 2, bpm: 140 }, { t: 3, bpm: 130 }]);
  assert.ok(Math.abs(r.distanceM - 100) < 2);
  assert.equal(r.denivele, 8);
  assert.deepEqual([r.fcActuelle, r.fcMoyenne, r.fcMax], [130, 130, 140]);
  const vide = resumeDirect([], []);
  assert.deepEqual([vide.distanceM, vide.fcActuelle, vide.fcMoyenne], [0, null, null]);
});

test('flux : position, distance, altitude et FC alignées ; un point par seconde au plus', () => {
  const points = [pt(0, 45, 5, 100), pt(0.4, 45.00001, 5, 100), pt(10, 45.0001, 5, 101), pt(20, 45.0002, 5, 102)];
  const flux = fluxEnregistres(points, [{ t: 9, bpm: 150 }]);
  const type = (t: string) => flux.find((f) => f.type === t)?.data;
  assert.equal(type('time')?.length, 3, 'le point à 0,4 s est écarté');
  assert.equal(type('latlng')?.length, 3);
  assert.equal(type('heartrate')?.[1], 150);
  assert.equal(type('heartrate')?.[2], null, 'plus de 10 s de la mesure');
  assert.equal(type('distance')?.[0], 0);
  assert.deepEqual(fluxEnregistres([], []), []);
  const seulementFc = fluxEnregistres([], [{ t: 1, bpm: 100 }, { t: 2, bpm: 110 }]);
  assert.deepEqual(seulementFc.map((f) => f.type), ['time', 'heartrate']);
});

test('ligne de fin : chrono seul (sans GPS ni FC), chiffres arrondis', () => {
  const l = ligneFin({ type: 'Other', debut: new Date(2026, 11, 5, 9, 30, 0), dureeS: 1805, points: [], mesures: [], nom: 'Autres du matin' });
  assert.equal(l.sport, 'Other');
  assert.equal(l.moving_time, 1805);
  assert.equal(l.start_date_local, '2026-12-05T09:30:00');
  assert.equal(l.distance_km, null);
  assert.equal(l.avg_heartrate, null);
  assert.equal(l.streams_gz, undefined);
  assert.ok(l.tss > 0);
});

test('ligne de fin : course avec GPS et ceinture, données acceptées par la vérification d’import', () => {
  const points = Array.from({ length: 30 }, (_, i) => pt(i * 10, 45 + i * 0.0001, 5, 100 + i * 0.5));
  const mesures = Array.from({ length: 30 }, (_, i) => ({ t: i * 10, bpm: 130 + (i % 5) }));
  const l = ligneFin({ type: 'Run', debut: new Date(2026, 11, 5, 18, 0, 0), dureeS: 300, points, mesures, nom: 'Course à pied du soir' });
  assert.ok((l.distance_km ?? 0) > 0.3 && (l.distance_km ?? 0) < 0.35, String(l.distance_km));
  assert.equal(l.avg_heartrate, 132);
  assert.equal(l.max_heartrate, 134);
  assert.ok(l.streams_gz && l.gpx_content);
  const v = verifierDonneesImport(l);
  assert.equal(v.ok, true, v.ok ? '' : v.erreur);
});

test('nom par défaut selon le moment', () => {
  assert.equal(nomParDefaut('Course à pied', new Date(2026, 11, 5, 8)), 'Course à pied du matin');
  assert.equal(nomParDefaut('Vélo', new Date(2026, 11, 5, 19)), 'Vélo du soir');
});
