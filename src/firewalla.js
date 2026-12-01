// -----------------------------------------------------------------------------
// Firewalla MSP API v2 client.
//
// Firewalla boxes expose no documented local API: the supported way to read
// them is the MSP API, served from the user's own MSP domain
// (https://<name>.firewalla.net/v2) with a personal access token.
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 15_000;
const ALARM_LIMIT = 200;

export class FirewallaError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'FirewallaError';
    this.status = status;
  }
}

/**
 * Reduce what the user typed ("https://x.firewalla.net/", "x") to a host name.
 * The token is only ever sent to a firewalla.net host: a mistyped or hostile
 * domain must not receive it.
 */
export function normalizeDomain(input) {
  let host = String(input ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split(/[/?#]/)[0];
  if (host !== '' && !host.includes('.')) {
    host = `${host}.firewalla.net`;
  }
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.firewalla\.net$/.test(host)) {
    throw new FirewallaError('The MSP domain must look like <name>.firewalla.net');
  }
  return host;
}

// The API answers either a bare array or `{ count, results }`.
const unwrap = (body) => (Array.isArray(body) ? body : (body?.results ?? []));

export function createClient({ msp_domain, access_token }, fetchImpl = globalThis.fetch) {
  const base = `https://${normalizeDomain(msp_domain)}/v2`;

  async function request(method, path) {
    let response;
    try {
      response = await fetchImpl(`${base}${path}`, {
        method,
        headers: { Authorization: `Token ${access_token}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      throw new FirewallaError(`Firewalla API unreachable: ${err.message}`);
    }
    if (!response.ok) {
      throw new FirewallaError(`Firewalla API answered HTTP ${response.status}`, response.status);
    }
    const text = await response.text();
    return text === '' ? null : JSON.parse(text);
  }

  return {
    async boxes() {
      return unwrap(await request('GET', '/boxes'));
    },
    async devices() {
      return unwrap(await request('GET', '/devices'));
    },
    async rules() {
      return unwrap(await request('GET', '/rules'));
    },
    async activeAlarms() {
      const query = encodeURIComponent('status:active');
      return unwrap(await request('GET', `/alarms?query=${query}&limit=${ALARM_LIMIT}`));
    },
    pauseRule(ruleId) {
      return request('POST', `/rules/${encodeURIComponent(ruleId)}/pause`);
    },
    resumeRule(ruleId) {
      return request('POST', `/rules/${encodeURIComponent(ruleId)}/resume`);
    },
  };
}

/** Fetch everything the integration shows, in one snapshot. */
export async function fetchSnapshot(client) {
  const [boxes, devices, rules, alarms] = await Promise.all([
    client.boxes(),
    client.devices(),
    client.rules(),
    client.activeAlarms(),
  ]);
  return { boxes, devices, rules, alarms, fetchedAt: Date.now() };
}
