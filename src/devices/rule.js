// Device type: FIREWALL RULE. A switch: on = the rule is active, off = paused.

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'rule';

const FEATURE = { ACTIVE: 'active' };

export const ruleExternalId = (gladys, rule) => gladys.externalIds(DEVICE_TYPE, rule.id).device;

const ruleName = (rule) => {
  const label = [rule.action, rule.target?.value].filter(Boolean).join(' ');
  return `Firewalla rule: ${label || rule.id}`;
};

export const isActive = (rule) => rule.status !== 'paused';

export const rule = {
  key: DEVICE_TYPE,

  buildDevices(gladys, snapshot) {
    return snapshot.rules.map((r) => {
      const ids = gladys.externalIds(DEVICE_TYPE, r.id);
      return {
        name: ruleName(r),
        external_id: ids.device,
        features: [
          {
            name: 'Rule active',
            external_id: ids.feature(FEATURE.ACTIVE),
            category: DEVICE_FEATURE_CATEGORIES.SWITCH,
            type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
            min: 0,
            max: 1,
            read_only: false,
            has_feedback: true,
            keep_history: true,
          },
        ],
      };
    });
  },

  buildStates(gladys, snapshot) {
    return snapshot.rules.map((r) => ({
      device_feature_external_id: gladys.externalIds(DEVICE_TYPE, r.id).feature(FEATURE.ACTIVE),
      state: isActive(r) ? 1 : 0,
    }));
  },

  /** Pause (0) or resume (1) a rule through the API. */
  async setActive(client, ruleId, active) {
    await (active ? client.resumeRule(ruleId) : client.pauseRule(ruleId));
  },
};
