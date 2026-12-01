// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions`, handled here by the same key. `fields` arrive
// resolved; the returned object holds the declared scalar `outputs`; throwing
// fails THIS action only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { rule } from './devices/rule.js';

const logger = createLogger({ name: 'scenes' });

// Publish the new state of the rule switch, so Gladys and the dashboards agree.
async function setRule(gladys, sync, externalId, active) {
  const target = await sync.setRuleActive(externalId, active);
  const [state] = rule.buildStates(gladys, { rules: [target] });
  await gladys.publishState(state.device_feature_external_id, state.state);
}

export const SCENE_ACTIONS = {
  async pause_rule(gladys, { fields, sync }) {
    logger.info(`Scene action pause_rule <- ${fields.rule}`);
    await setRule(gladys, sync, fields.rule, false);
    return { paused: true };
  },

  async resume_rule(gladys, { fields, sync }) {
    logger.info(`Scene action resume_rule <- ${fields.rule}`);
    await setRule(gladys, sync, fields.rule, true);
    return { resumed: true };
  },

  async refresh_data(gladys, { sync }) {
    logger.info('Scene action refresh_data');
    const { boxes, alarms } = await sync.refreshAndReport();
    return {
      active_alarms: alarms.length,
      online_boxes: boxes.filter((b) => b.online).length,
    };
  },
};
