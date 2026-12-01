import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FirewallaError, createClient, fetchSnapshot, normalizeDomain } from '../src/firewalla.js';
import { CONFIG, createFakeFetch, makeData } from './fixtures.js';

test('normalizeDomain accepts a bare name, a host or a URL', () => {
  assert.equal(normalizeDomain('acme'), 'acme.firewalla.net');
  assert.equal(normalizeDomain('Acme.firewalla.net'), 'acme.firewalla.net');
  assert.equal(normalizeDomain('https://acme.firewalla.net/v2/boxes'), 'acme.firewalla.net');
});

test('normalizeDomain refuses a host that is not firewalla.net: the token must not leak', () => {
  for (const bad of ['evil.example.com', 'firewalla.net.evil.com', '', 'a.firewalla.net.evil.io']) {
    assert.throws(() => normalizeDomain(bad), FirewallaError, bad);
  }
});

test('the client authenticates with the token and unwraps both list shapes', async () => {
  const fetchImpl = createFakeFetch(makeData());
  const snapshot = await fetchSnapshot(createClient(CONFIG, fetchImpl));
  assert.equal(snapshot.boxes.length, 1);
  assert.equal(snapshot.rules.length, 2);
  assert.equal(snapshot.alarms.length, 1);
  assert.ok(fetchImpl.calls.every((c) => c.headers.Authorization === 'Token secret-token'));
  assert.ok(fetchImpl.calls.every((c) => c.url.startsWith('https://acme.firewalla.net/v2/')));
});

test('an HTTP error becomes a FirewallaError carrying the status, never the token', async () => {
  const fetchImpl = createFakeFetch(makeData());
  fetchImpl.fail = true;
  await assert.rejects(createClient(CONFIG, fetchImpl).boxes(), (err) => {
    assert.equal(err.status, 401);
    assert.ok(!err.message.includes('secret-token'));
    return true;
  });
});

test('a network failure becomes a FirewallaError', async () => {
  const client = createClient(CONFIG, async () => {
    throw new Error('offline');
  });
  await assert.rejects(client.boxes(), /unreachable: offline/);
});

test('pause and resume call the rule endpoints', async () => {
  const data = makeData();
  const fetchImpl = createFakeFetch(data);
  const client = createClient(CONFIG, fetchImpl);
  await client.pauseRule('r1');
  assert.equal(data.rules[0].status, 'paused');
  await client.resumeRule('r1');
  assert.equal(data.rules[0].status, 'active');
  assert.deepEqual(
    fetchImpl.calls.map((c) => c.method),
    ['POST', 'POST'],
  );
});
