// Device type: FIREWALLA BOX. Read-only: online status and active alarms.

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'box';

const FEATURE = { ONLINE: 'online', ALARMS: 'alarms' };

// The platform id is the box gid, never its name.
export const boxExternalId = (gladys, box) => gladys.externalIds(DEVICE_TYPE, box.gid).device;

export const box = {
  key: DEVICE_TYPE,

  buildDevices(gladys, snapshot) {
    return snapshot.boxes.map((b) => {
      const ids = gladys.externalIds(DEVICE_TYPE, b.gid);
      return {
        name: `Firewalla ${b.name ?? b.model ?? b.gid}`,
        external_id: ids.device,
        features: [
          {
            name: 'Online',
            external_id: ids.feature(FEATURE.ONLINE),
            category: DEVICE_FEATURE_CATEGORIES.INPUT,
            type: DEVICE_FEATURE_TYPES.INPUT.BINARY,
            min: 0,
            max: 1,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
          {
            name: 'Active alarms',
            external_id: ids.feature(FEATURE.ALARMS),
            category: DEVICE_FEATURE_CATEGORIES.RISK,
            type: DEVICE_FEATURE_TYPES.RISK.INTEGER,
            min: 0,
            max: 100000,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
        ],
      };
    });
  },

  buildStates(gladys, snapshot) {
    return snapshot.boxes.flatMap((b) => {
      const ids = gladys.externalIds(DEVICE_TYPE, b.gid);
      const alarms = snapshot.alarms.filter((a) => a.gid === b.gid).length;
      return [
        { device_feature_external_id: ids.feature(FEATURE.ONLINE), state: b.online ? 1 : 0 },
        { device_feature_external_id: ids.feature(FEATURE.ALARMS), state: alarms },
      ];
    });
  },
};
