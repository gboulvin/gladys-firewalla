// -----------------------------------------------------------------------------
// Synchronization with Firewalla: one fetch feeds every device, the scene
// triggers and the dashboard widget. Holds the last snapshot.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { createClient, fetchSnapshot } from './firewalla.js';
import { EMPTY_SNAPSHOT, buildDiscoveredDevices, buildStates } from './devices/index.js';
import { boxExternalId } from './devices/box.js';
import { ruleExternalId, rule as ruleDevice } from './devices/rule.js';
import { msg } from './text.js';

const logger = createLogger({ name: 'sync' });

export const TRIGGERS = {
  ALARM_RAISED: 'alarm_raised',
  BOX_OFFLINE: 'box_offline',
  NEW_DEVICE: 'new_device',
};
export const SCENE_TRIGGER_KEYS = Object.values(TRIGGERS);

// Unchanged values are re-sent every 30 minutes so they stay recently dated.
const HEARTBEAT_MS = 30 * 60 * 1000;
// A flood of alarms must not exhaust the 300 events/minute of the host API.
const MAX_EVENTS_PER_REFRESH = 20;

const alarmKey = (a) => `${a.gid}:${a.aid}`;
const deviceKey = (d) => `${d.gid}:${d.id}`;

/**
 * Scene events to fire between two snapshots. `previous` is null on the first
 * snapshot: what already exists is not news.
 */
export function diffEvents(gladys, previous, next) {
  if (!previous) {
    return [];
  }
  const events = [];
  const boxById = new Map(next.boxes.map((b) => [b.gid, b]));
  const knownAlarms = new Set(previous.alarms.map(alarmKey));
  for (const a of next.alarms) {
    if (knownAlarms.has(alarmKey(a))) continue;
    const b = boxById.get(a.gid);
    events.push({
      key: TRIGGERS.ALARM_RAISED,
      data: {
        device: b ? boxExternalId(gladys, b) : null,
        box_name: b?.name ?? a.gid,
        type: String(a.type ?? ''),
        message: String(a.message ?? '').slice(0, 500),
        alarm_id: String(a.aid),
      },
    });
  }
  const wasOnline = new Map(previous.boxes.map((b) => [b.gid, b.online]));
  for (const b of next.boxes) {
    if (wasOnline.get(b.gid) === true && !b.online) {
      events.push({
        key: TRIGGERS.BOX_OFFLINE,
        data: { device: boxExternalId(gladys, b), box_name: b.name ?? b.gid },
      });
    }
  }
  const knownDevices = new Set(previous.devices.map(deviceKey));
  for (const d of next.devices) {
    if (knownDevices.has(deviceKey(d))) continue;
    const b = boxById.get(d.gid);
    events.push({
      key: TRIGGERS.NEW_DEVICE,
      data: {
        device: b ? boxExternalId(gladys, b) : null,
        box_name: b?.name ?? d.gid,
        name: d.name ?? '',
        ip: d.ip ?? '',
        mac: d.id,
      },
    });
  }
  return events.slice(0, MAX_EVENTS_PER_REFRESH);
}

export function createSync(gladys, getConfig, fetchImpl) {
  let snapshot = EMPTY_SNAPSHOT;
  let hasSnapshot = false;
  let knownDeviceIds = '';
  let timer = null;

  const client = () => createClient(getConfig(), fetchImpl);

  const sync = {
    get snapshot() {
      return snapshot;
    },

    /** Devices to publish for the current snapshot. */
    devices() {
      return buildDiscoveredDevices(gladys, snapshot);
    },

    /**
     * Fetch, publish the states and fire the scene events. Re-publishes the
     * discovered devices when the set changed (or when `discover` is true).
     * Throws when Firewalla cannot be reached.
     */
    async refresh({ discover = false } = {}) {
      if (!isConfigured(getConfig())) {
        throw new Error('Not configured');
      }
      const next = await fetchSnapshot(client());
      const events = diffEvents(gladys, hasSnapshot ? snapshot : null, next);
      snapshot = next;
      hasSnapshot = true;

      const ids = sync
        .devices()
        .map((d) => d.external_id)
        .join(',');
      if (discover || ids !== knownDeviceIds) {
        knownDeviceIds = ids;
        await gladys.publishDiscoveredDevices(sync.devices());
      }
      await gladys.publishChangedStates(buildStates(gladys, snapshot), { heartbeat: HEARTBEAT_MS });
      for (const event of events) {
        try {
          await gladys.publishSceneEvent(event.key, event.data);
        } catch (err) {
          logger.error(`Scene event ${event.key} failed`, err);
        }
      }
      return snapshot;
    },

    /** Refresh and report the status shown in the Configuration screen. */
    async refreshAndReport(options) {
      try {
        const result = await sync.refresh(options);
        await gladys.setConnectionStatus(true);
        return result;
      } catch (err) {
        logger.error('Refresh failed', err.message);
        await gladys
          .setConnectionStatus(
            false,
            isConfigured(getConfig())
              ? msg(
                  'Firewalla is unreachable: check the MSP domain and the access token.',
                  'Firewalla est injoignable : vérifiez le domaine MSP et le jeton d’accès.',
                  'Firewalla ist nicht erreichbar: MSP-Domain und Zugriffstoken prüfen.',
                  'Firewalla no responde: compruebe el dominio MSP y el token de acceso.',
                )
              : msg(
                  'Enter the MSP domain and the access token.',
                  'Renseignez le domaine MSP et le jeton d’accès.',
                  'MSP-Domain und Zugriffstoken eintragen.',
                  'Introduzca el dominio MSP y el token de acceso.',
                ),
          )
          .catch(() => {});
        throw err;
      }
    },

    /** (Re)start the periodic refresh at the configured interval. */
    start() {
      sync.stop();
      timer = setInterval(() => {
        sync.refreshAndReport().catch(() => {});
      }, getConfig().poll_frequency * 1000);
      timer.unref?.();
    },

    stop() {
      clearInterval(timer);
      timer = null;
    },

    /** The user toggled a rule device: pause or resume it on Firewalla. */
    async setRuleActive(ruleExternalIdValue, active) {
      const target = snapshot.rules.find((r) => ruleExternalId(gladys, r) === ruleExternalIdValue);
      if (!target) {
        throw new Error(`Unknown rule ${ruleExternalIdValue}`);
      }
      await ruleDevice.setActive(client(), target.id, active);
      target.status = active ? 'active' : 'paused';
      return target;
    },
  };
  return sync;
}
