// Device type: NETWORK DEVICE seen by a box. Read-only: connected or not.

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'network-device';

const FEATURE = { ONLINE: 'online' };

// The MAC address identifies the device, the name is a label the user edits.
// Prefixed by the box: the same MAC can be seen by two boxes.
const platformId = (d) => `${d.gid}_${d.id}`;

export const networkDevice = {
  key: DEVICE_TYPE,

  buildDevices(gladys, snapshot) {
    return snapshot.devices.map((d) => {
      const ids = gladys.externalIds(DEVICE_TYPE, platformId(d));
      return {
        name: d.name || d.ip || d.id,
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
        ],
      };
    });
  },

  buildStates(gladys, snapshot) {
    return snapshot.devices.map((d) => ({
      device_feature_external_id: gladys
        .externalIds(DEVICE_TYPE, platformId(d))
        .feature(FEATURE.ONLINE),
      state: d.online ? 1 : 0,
    }));
  },
};
