import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { createSync } from '../src/sync.js';
import { STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { CONFIG, createFakeFetch, makeData } from './fixtures.js';

const widget = WIDGETS[STATUS_WIDGET];

async function setup(rawConfig = CONFIG) {
  const gladys = createFakeGladys();
  const config = normalizeConfig(rawConfig);
  const sync = createSync(gladys, () => config, createFakeFetch(makeData()));
  if (rawConfig.access_token) await sync.refresh();
  return { gladys, config, sync };
}

test('the status content is valid and shows the counts', async () => {
  const { gladys, config, sync } = await setup();
  const content = await widget.get(gladys, { settings: {}, config, sync });
  assert.deepEqual(validateWidgetContent(content), []);
  const items = content.components.find((c) => c.type === 'status').items;
  assert.deepEqual(
    items.map((i) => i.value),
    ['1 / 1', '1', '1 / 2', '1 / 2'],
  );
});

test('the content asks for the credentials when not configured', async () => {
  const { gladys, config, sync } = await setup({});
  const content = await widget.get(gladys, { settings: {}, config, sync });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the refresh button works and answers a short toast', async () => {
  const { gladys, config, sync } = await setup();
  const content = await widget.get(gladys, { settings: {}, config, sync });
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: action.key, params: {}, config, sync });
  assert.ok(message.en && message.en.length <= 200);
});

test('an unknown widget action fails', async () => {
  const { gladys, config, sync } = await setup();
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', config, sync }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
