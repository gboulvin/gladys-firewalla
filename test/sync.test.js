import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { SCENE_TRIGGER_KEYS, TRIGGERS, createSync } from '../src/sync.js';
import { CONFIG, createFakeFetch, makeData } from './fixtures.js';

function setup(config = CONFIG) {
  const gladys = createFakeGladys();
  const data = makeData();
  const fetchImpl = createFakeFetch(data);
  const cfg = normalizeConfig(config);
  const sync = createSync(gladys, () => cfg, fetchImpl);
  return { gladys, data, fetchImpl, sync };
}

test('the first refresh publishes devices and states but fires no scene event', async () => {
  const { gladys, sync } = setup();
  await sync.refresh();
  assert.equal(gladys.fake.discoveredDevices.length, 5);
  assert.ok(gladys.fake.states.length > 0);
  assert.deepEqual(gladys.fake.sceneEvents, []);
});

test('a new alarm fires alarm_raised once, with declared data only', async () => {
  const { gladys, data, sync } = setup();
  await sync.refresh();
  data.alarms.push({ gid: 'box-1', aid: 2, type: 9, message: 'Intrusion' });
  await sync.refresh();
  await sync.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data: event }] = gladys.fake.sceneEvents;
  assert.equal(key, TRIGGERS.ALARM_RAISED);
  assert.equal(event.message, 'Intrusion');
  assert.equal(event.device, 'ext:' + event.device.split(':')[1] + ':box:box-1');
});

test('a box going offline fires box_offline, only on the transition', async () => {
  const { gladys, data, sync } = setup();
  await sync.refresh();
  data.boxes[0].online = false;
  await sync.refresh();
  await sync.refresh();
  const events = gladys.fake.sceneEvents.filter((e) => e.key === TRIGGERS.BOX_OFFLINE);
  assert.equal(events.length, 1);
  assert.equal(events[0].data.box_name, 'Home');
  assert.equal(gladys.fake.lastState(`${events[0].data.device}:online`), 0);
});

test('a device the box did not know fires new_device and is published', async () => {
  const { gladys, data, sync } = setup();
  await sync.refresh();
  data.devices.push({ gid: 'box-1', id: 'AA:BB:CC:00:00:03', name: 'Phone', ip: '192.168.1.12' });
  await sync.refresh();
  const events = gladys.fake.sceneEvents.filter((e) => e.key === TRIGGERS.NEW_DEVICE);
  assert.equal(events.length, 1);
  assert.equal(events[0].data.mac, 'AA:BB:CC:00:00:03');
  assert.equal(gladys.fake.discoveredDevices.length, 6, 'the new device is discoverable');
});

test('SCENE_TRIGGER_KEYS lists every trigger', () => {
  assert.deepEqual(SCENE_TRIGGER_KEYS.sort(), ['alarm_raised', 'box_offline', 'new_device']);
});

test('refresh refuses to run without credentials', async () => {
  const { sync } = setup({});
  await assert.rejects(sync.refresh(), /Not configured/);
});

test('refreshAndReport reports the connection status', async () => {
  const { gladys, fetchImpl, sync } = setup();
  await sync.refreshAndReport();
  assert.equal(gladys.fake.connectionStatus?.connected ?? gladys.fake.connectionStatus, true);
  fetchImpl.fail = true;
  await assert.rejects(sync.refreshAndReport());
});

test('setRuleActive pauses and resumes the rule on Firewalla', async () => {
  const { gladys, data, sync } = setup();
  await sync.refresh();
  const ruleId = gladys.externalIds('rule', 'r1').device;
  await sync.setRuleActive(ruleId, false);
  assert.equal(data.rules[0].status, 'paused');
  await sync.setRuleActive(ruleId, true);
  assert.equal(data.rules[0].status, 'active');
  await assert.rejects(sync.setRuleActive('unknown', true), /Unknown rule/);
});
