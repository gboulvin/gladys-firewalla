import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { actions } from '../src/actions.js';
import { createSync } from '../src/sync.js';
import { CONFIG, createFakeFetch, makeData } from './fixtures.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const outputsOf = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

async function setup() {
  const gladys = createFakeGladys();
  const data = makeData();
  const config = normalizeConfig(CONFIG);
  const sync = createSync(gladys, () => config, createFakeFetch(data));
  await sync.refresh();
  return { gladys, data, config, sync };
}

test('pause_rule pauses the rule and publishes its new state', async () => {
  const { gladys, data, sync } = await setup();
  const rule = gladys.externalIds('rule', 'r1');
  const outputs = await SCENE_ACTIONS.pause_rule(gladys, { fields: { rule: rule.device }, sync });
  assert.deepEqual(outputs, { paused: true });
  assert.equal(data.rules[0].status, 'paused');
  assert.equal(gladys.fake.lastState(rule.feature('active')), 0);
});

test('resume_rule reactivates a paused rule', async () => {
  const { gladys, data, sync } = await setup();
  const rule = gladys.externalIds('rule', 'r2');
  const outputs = await SCENE_ACTIONS.resume_rule(gladys, { fields: { rule: rule.device }, sync });
  assert.deepEqual(outputs, { resumed: true });
  assert.equal(data.rules[1].status, 'active');
  assert.equal(gladys.fake.lastState(rule.feature('active')), 1);
});

test('a scene action on something that is not a rule fails', async () => {
  const { gladys, sync } = await setup();
  await assert.rejects(
    SCENE_ACTIONS.pause_rule(gladys, {
      fields: { rule: gladys.externalIds('box', 'box-1').device },
      sync,
    }),
    /Unknown rule/,
  );
});

test('refresh_data returns the declared outputs', async () => {
  const { gladys, sync } = await setup();
  const outputs = await SCENE_ACTIONS.refresh_data(gladys, { sync });
  assert.deepEqual(outputs, { active_alarms: 1, online_boxes: 1 });
  assert.deepEqual(Object.keys(outputs), outputsOf('refresh_data'));
});

test('test_connection reports the counts, or asks for the credentials', async () => {
  const { gladys, config, sync } = await setup();
  const ok = await actions.test_connection(gladys, { config, sync });
  assert.match(ok.en, /1 box\(es\), 2 device\(s\), 2 rule\(s\)/);
  const empty = await actions.test_connection(gladys, { config: normalizeConfig(), sync });
  assert.match(empty.en, /Enter the MSP domain/);
});
