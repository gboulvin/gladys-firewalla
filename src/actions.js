// Manifest `actions`: buttons of the Configuration screen. The message resolved
// by a handler is shown under the button.

import { isConfigured } from './config.js';
import { msg } from './text.js';

export const actions = {
  async test_connection(gladys, { config, sync }) {
    if (!isConfigured(config)) {
      return msg(
        'Enter the MSP domain and the access token, then save.',
        'Renseignez le domaine MSP et le jeton d’accès, puis enregistrez.',
        'MSP-Domain und Zugriffstoken eintragen und speichern.',
        'Introduzca el dominio MSP y el token de acceso y guarde.',
      );
    }
    try {
      const { boxes, devices, rules } = await sync.refreshAndReport({ discover: true });
      return msg(
        `Connected: ${boxes.length} box(es), ${devices.length} device(s), ${rules.length} rule(s).`,
        `Connecté : ${boxes.length} box, ${devices.length} appareil(s), ${rules.length} règle(s).`,
        `Verbunden: ${boxes.length} Box(en), ${devices.length} Gerät(e), ${rules.length} Regel(n).`,
        `Conectado: ${boxes.length} caja(s), ${devices.length} dispositivo(s), ${rules.length} regla(s).`,
      );
    } catch (err) {
      return msg(
        `Connection failed: ${err.message}`,
        `Échec de la connexion : ${err.message}`,
        `Verbindung fehlgeschlagen: ${err.message}`,
        `Error de conexión: ${err.message}`,
      );
    }
  },
};
