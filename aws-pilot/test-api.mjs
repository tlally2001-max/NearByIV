import assert from 'node:assert/strict';
import { createDirectoryApi } from './api.mjs';
const calls = [];
const testFetch = async (url, options) => {
  calls.push({url: new URL(url), options});
  return { ok: true, json: async () => [{ count: 3424 }] };
};
const api = createDirectoryApi({ backend: 'https://example.invalid/', key: 'test-key' }, testFetch);
await api.stateCounts();
await api.providers({ state: 'New York', offset: 25, limit: 25 });
assert.equal(calls[0].url.pathname, '/rest/rpc/get_state_counts');
assert.equal(calls[1].url.pathname, '/rest/providers');
assert.equal(calls[1].url.searchParams.get('State'), 'eq.New York');
assert.equal(calls[1].url.searchParams.get('offset'), '25');
assert.equal(calls[1].options.headers.apikey, 'test-key');
await assert.rejects(() => api.providers({ offset: -1 }));
const failed = createDirectoryApi({ backend: 'https://example.invalid', key: 'test-key' }, async () => ({ok:false,status:403}));
await assert.rejects(() => failed.stateCounts(), /403/);
console.log('API contract tests passed (mock data, no live AWS connection).');
