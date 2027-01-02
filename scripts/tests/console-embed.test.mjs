import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { consoleOrigin } from '../../src/lib/console-embed.mjs';

test('only the three console origins receive the ready message and may embed the portal', () => {
  const hosts = ['code.aicodeme.xyz', 'code.aicodeme.cn', 'hkcode.aicodeme.xyz'];
  const origins = hosts.map(host => 'https://' + host);
  for (const origin of origins) assert.equal(consoleOrigin(origin + '/dashboard'), origin);
  for (const invalid of ['', 'http://code.aicodeme.cn', 'https://hkcode.aicodeme.xyz:8443', 'https://code.aicodeme.xyz.example.org']) {
    assert.equal(consoleOrigin(invalid), null);
  }
  const config = readFileSync(new URL('../../deploy/nginx/zerowallscience-web.https.conf', import.meta.url), 'utf8');
  const policy = config.match(/"frame-ancestors 'self' ([^"]+)"/);
  assert.deepEqual(policy?.[1].split(' '), origins);
  assert.match(config, /"sandbox;[^"]+frame-ancestors 'self'"/);
});
