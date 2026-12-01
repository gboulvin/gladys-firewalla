// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. This module provides defaults and normalizes the received
// object, so the rest of the code never has to deal with `undefined`.
// -----------------------------------------------------------------------------

export const MIN_POLL_FREQUENCY = 60;
export const MAX_POLL_FREQUENCY = 3600;

// Must stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  msp_domain: '',
  access_token: '',
  // Seconds between two refreshes of the Firewalla data.
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    msp_domain: String(raw.msp_domain ?? '').trim(),
    access_token: String(raw.access_token ?? '').trim(),
    poll_frequency: Number.isFinite(frequency)
      ? Math.min(MAX_POLL_FREQUENCY, Math.max(MIN_POLL_FREQUENCY, frequency))
      : DEFAULT_CONFIG.poll_frequency,
  };
}

/** True when the user filled in what is needed to reach the Firewalla API. */
export function isConfigured(config) {
  return config.msp_domain !== '' && config.access_token !== '';
}
