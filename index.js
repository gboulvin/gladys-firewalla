// -----------------------------------------------------------------------------
// Entry point of the Firewalla integration for Gladys.
//
// SDK wiring only: the logic lives in src/ (API client, sync, devices, scenes,
// widgets). Handlers are registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { isConfigured, normalizeConfig } from './src/config.js';
import { createSync } from './src/sync.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';
import { actions } from './src/actions.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();
const sync = createSync(gladys, () => config);

// Discovery: Gladys asks for the list of devices.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  if (isConfigured(config)) {
    await sync.refreshAndReport({ discover: true });
  } else {
    await gladys.publishDiscoveredDevices([]);
  }
});

// Command: the user toggles a rule switch (1 = active, 0 = paused).
gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  await sync.setRuleActive(device.external_id, value === 1);
  await gladys.publishState(feature.external_id, value === 1 ? 1 : 0);
});

// Buttons of the Configuration screen.
for (const [key, handler] of Object.entries(actions)) {
  gladys.onAction(key, (fields) => handler(gladys, { fields, config, sync }));
}

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(gladys, { fields, config, sync }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) => widget.get(gladys, { ...request, config, sync }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config, sync }),
    );
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  sync.start();
  await sync.refreshAndReport({ discover: true }).catch(() => {});
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    sync.start();
    await sync.refreshAndReport({ discover: true }).catch(() => {});
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.on('disconnected', () => sync.stop());

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  sync.stop();
});

logger.info('Starting the Firewalla integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
