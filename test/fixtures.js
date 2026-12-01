// Firewalla MSP API fixtures and a fake fetch, so no test touches the network.

export const CONFIG = {
  msp_domain: 'acme.firewalla.net',
  access_token: 'secret-token',
  poll_frequency: 300,
};

export const makeData = () => ({
  boxes: [{ gid: 'box-1', name: 'Home', model: 'gold', online: true }],
  devices: [
    { gid: 'box-1', id: 'AA:BB:CC:00:00:01', name: 'Laptop', ip: '192.168.1.10', online: true },
    { gid: 'box-1', id: 'AA:BB:CC:00:00:02', name: 'TV', ip: '192.168.1.11', online: false },
  ],
  rules: [
    {
      id: 'r1',
      action: 'block',
      target: { type: 'domain', value: 'ads.example.com' },
      status: 'active',
    },
    { id: 'r2', action: 'block', target: { type: 'category', value: 'games' }, status: 'paused' },
  ],
  alarms: [{ gid: 'box-1', aid: 1, type: 1, message: 'Abnormal upload' }],
});

/**
 * Fake fetch serving `data` (mutable between calls). Records the requests and
 * applies pause/resume to the rules.
 */
export function createFakeFetch(data) {
  const calls = [];
  const json = (body) => ({ ok: true, status: 200, text: async () => JSON.stringify(body) });
  const fetchImpl = async (url, options) => {
    const { pathname } = new URL(url);
    calls.push({ url, method: options.method, headers: options.headers });
    if (fetchImpl.fail) return { ok: false, status: 401, text: async () => '' };
    const action = pathname.match(/^\/v2\/rules\/([^/]+)\/(pause|resume)$/);
    if (action) {
      data.rules.find((r) => r.id === action[1]).status =
        action[2] === 'pause' ? 'paused' : 'active';
      return json({ ok: true });
    }
    if (pathname === '/v2/boxes') return json(data.boxes);
    if (pathname === '/v2/devices') return json(data.devices);
    if (pathname === '/v2/rules') return json({ count: data.rules.length, results: data.rules });
    if (pathname === '/v2/alarms') return json({ count: data.alarms.length, results: data.alarms });
    return { ok: false, status: 404, text: async () => '' };
  };
  fetchImpl.calls = calls;
  return fetchImpl;
}
