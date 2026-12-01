// -----------------------------------------------------------------------------
// Device registry. Each device type lives in its own file and exposes
//   - key
//   - buildDevices(gladys, snapshot): discovery payloads, one per object found
//   - buildStates(gladys, snapshot):  the current value of every feature
// A snapshot is what src/firewalla.js fetched: { boxes, devices, rules, alarms }.
// -----------------------------------------------------------------------------

import { box } from './box.js';
import { networkDevice } from './networkDevice.js';
import { rule } from './rule.js';

export const DEVICE_BLUEPRINTS = [box, networkDevice, rule];

export const EMPTY_SNAPSHOT = { boxes: [], devices: [], rules: [], alarms: [], fetchedAt: null };

export function buildDiscoveredDevices(gladys, snapshot) {
  return DEVICE_BLUEPRINTS.flatMap((bp) => bp.buildDevices(gladys, snapshot));
}

export function buildStates(gladys, snapshot) {
  return DEVICE_BLUEPRINTS.flatMap((bp) => bp.buildStates(gladys, snapshot));
}
