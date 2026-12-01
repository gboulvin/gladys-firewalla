import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  EMPTY_SNAPSHOT,
  buildDiscoveredDevices,
  buildStates,
} from '../src/devices/index.js';
import { makeData } from './fixtures.js';

const gladys = createFakeGladys();
const snapshot = { ...makeData(), fetchedAt: 1 };

test('one device per box, network device and rule', () => {
  const devices = buildDiscoveredDevices(gladys, snapshot);
  assert.equal(devices.length, 1 + 2 + 2);
  assert.equal(buildDiscoveredDevices(gladys, EMPTY_SNAPSHOT).length, 0);
});

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, snapshot));
  assert.equal(fresh.fake.discoveredDevices.length, 5);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, snapshot)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max) && feature.min <= feature.max, `${where}: max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('external_ids are unique and built from platform ids, not names', () => {
  const ids = buildDiscoveredDevices(gladys, snapshot).map((d) => d.external_id);
  assert.equal(new Set(ids).size, ids.length);
  const renamed = structuredClone(snapshot);
  renamed.boxes[0].name = 'Renamed';
  renamed.devices[0].name = 'Renamed';
  const after = buildDiscoveredDevices(gladys, renamed).map((d) => d.external_id);
  assert.deepEqual(after, ids);
});

test('every state targets a published feature', () => {
  const features = new Set(
    buildDiscoveredDevices(gladys, snapshot).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const states = buildStates(gladys, snapshot);
  assert.equal(states.length, features.size);
  for (const state of states) {
    assert.ok(features.has(state.device_feature_external_id));
  }
});

test('states reflect online status, alarm count and rule pause', () => {
  const states = buildStates(gladys, snapshot);
  const value = (suffix) => states.find((s) => s.device_feature_external_id.endsWith(suffix)).state;
  assert.equal(value('box:box-1:online'), 1);
  assert.equal(value('box:box-1:alarms'), 1);
  assert.equal(value('rule:r1:active'), 1);
  assert.equal(value('rule:r2:active'), 0);
  assert.equal(value('AA:BB:CC:00:00:02:online'), 0);
});

test('every blueprint exposes the required shape', () => {
  for (const bp of DEVICE_BLUEPRINTS) {
    assert.equal(typeof bp.key, 'string');
    assert.equal(typeof bp.buildDevices, 'function');
    assert.equal(typeof bp.buildStates, 'function');
  }
});
