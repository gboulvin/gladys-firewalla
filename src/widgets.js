// -----------------------------------------------------------------------------
// Dashboard widget: the state of the Firewalla network at a glance, with a
// refresh button. Content is declarative (`status`, `button`...): the core
// renders it with its own theme and translations.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { isActive } from './devices/rule.js';
import { msg } from './text.js';

const logger = createLogger({ name: 'widgets' });

export const STATUS_WIDGET = 'firewalla_status';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [STATUS_WIDGET]: {
    async get(gladys, { config, sync }) {
      logger.debug(`onWidgetGet <- ${STATUS_WIDGET}`);
      if (!isConfigured(config)) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              text: msg(
                'Enter the MSP domain and the access token in the integration settings.',
                'Renseignez le domaine MSP et le jeton d’accès dans la configuration.',
                'MSP-Domain und Zugriffstoken in den Einstellungen eintragen.',
                'Introduzca el dominio MSP y el token de acceso en los ajustes.',
              ),
            },
          ],
        };
      }
      const { boxes, devices, rules, alarms } = sync.snapshot;
      const onlineBoxes = boxes.filter((b) => b.online).length;
      const onlineDevices = devices.filter((d) => d.online).length;
      const pausedRules = rules.filter((r) => !isActive(r)).length;
      return {
        ttl_seconds: 60,
        components: [
          {
            type: 'status',
            items: [
              {
                label: msg('Boxes online', 'Boxes en ligne', 'Boxen online', 'Cajas en línea'),
                icon: 'shield',
                value: `${onlineBoxes} / ${boxes.length}`,
                color:
                  boxes.length > 0 && onlineBoxes === boxes.length
                    ? WIDGET_COLORS.SUCCESS
                    : WIDGET_COLORS.DANGER,
              },
              {
                label: msg('Active alarms', 'Alarmes actives', 'Aktive Alarme', 'Alarmas activas'),
                icon: 'bell',
                value: String(alarms.length),
                color: alarms.length > 0 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
              },
              {
                label: msg(
                  'Devices online',
                  'Appareils en ligne',
                  'Geräte online',
                  'Dispositivos en línea',
                ),
                icon: 'wifi',
                value: `${onlineDevices} / ${devices.length}`,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: msg(
                  'Paused rules',
                  'Règles en pause',
                  'Pausierte Regeln',
                  'Reglas en pausa',
                ),
                icon: 'pause',
                value: `${pausedRules} / ${rules.length}`,
                color: pausedRules > 0 ? WIDGET_COLORS.INFO : WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: msg('Refresh', 'Rafraîchir', 'Aktualisieren', 'Actualizar'),
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, sync }) {
      logger.info(`onWidgetAction <- ${STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await sync.refreshAndReport();
        return msg(
          'Data refreshed.',
          'Données rafraîchies.',
          'Daten aktualisiert.',
          'Datos actualizados.',
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
