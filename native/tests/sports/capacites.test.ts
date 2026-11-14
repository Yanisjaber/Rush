import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aUneDistance, aUnDenivele, aUnParcours } from '../../src/data/sports/capacites.ts';

test('aUneDistance : les sports d\'endurance oui, la salle, Hyrox et les sports de balle non', () => {
  for (const t of ['Run', 'Ride', 'Swim', 'Triathlon', 'Duathlon', 'Hike', 'AlpineSki', 'Rowing', 'Other', 'SportInconnu']) assert.equal(aUneDistance(t), true, t);
  for (const t of ['WeightTraining', 'Yoga', 'HighIntensityIntervalTraining', 'Hyrox', 'Soccer', 'Tennis', 'Golf', 'RockClimbing']) assert.equal(aUneDistance(t), false, t);
});

test('aUnDenivele : seulement les sports avec distance, hors natation et sports d\'eau', () => {
  assert.equal(aUnDenivele('Run'), true);
  assert.equal(aUnDenivele('Hike'), true);
  assert.equal(aUnDenivele('Swim'), false);
  assert.equal(aUnDenivele('Kayaking'), false);
  assert.equal(aUnDenivele('Soccer'), false);
  assert.equal(aUnParcours('Soccer'), false);
  assert.equal(aUnParcours('Ride'), true);
});
