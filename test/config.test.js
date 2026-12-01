import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, isConfigured, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the credentials and coerces the interval', () => {
  const config = normalizeConfig({
    msp_domain: ' a.firewalla.net ',
    access_token: ' t ',
    poll_frequency: '600',
  });
  assert.equal(config.msp_domain, 'a.firewalla.net');
  assert.equal(config.access_token, 't');
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig keeps the interval within the allowed range', () => {
  assert.equal(normalizeConfig({ poll_frequency: 5 }).poll_frequency, 60);
  assert.equal(normalizeConfig({ poll_frequency: 99999 }).poll_frequency, 3600);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
});

test('isConfigured needs both the domain and the token', () => {
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(isConfigured(normalizeConfig({ msp_domain: 'a.firewalla.net' })), false);
  assert.equal(
    isConfigured(normalizeConfig({ msp_domain: 'a.firewalla.net', access_token: 't' })),
    true,
  );
});
