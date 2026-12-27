import assert from 'node:assert/strict';
import test from 'node:test';
import { startupRead } from '../shared/startup.ts';
import { usualRequest } from '../server/genie/preferences.ts';

test('gateway recovery retries only GET and stops at readiness', async t => {
  const statuses = [502, 503, 504, 200];
  const calls = t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    assert.equal(url, '/health');
    assert.equal(options.method, 'GET');
    return new Response('', { status: statuses.shift() });
  });
  assert.equal((await startupRead('/health', undefined, [1, 1, 1])).status, 200);
  assert.equal(calls.mock.callCount(), 4);
});

test('no replay on auth, throttling or permanent failures, and finite gateway retries', async t => {
  let status = 401;
  const calls = t.mock.method(globalThis, 'fetch', async () => new Response('', { status }));
  for (status of [401, 403, 429, 500, 502]) {
    assert.equal((await startupRead('/api/me', undefined, [1, 1])).status, status);
  }
  assert.equal(calls.mock.callCount(), 7);
});

test('logout during retry backoff cancels the pending session read', async t => {
  const session = new AbortController();
  const calls = t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 502 }));
  const pending = startupRead('/api/me', session.signal, [5000]);
  setTimeout(() => session.abort(), 10);
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal(calls.mock.callCount(), 1);
});

test('requests for usual dishes allow a restaurant but never capture checkout or edit commands', () => {
  assert.equal(usualRequest('My usual from Sweet Corner 85?')?.restaurant, 'Sweet Corner 85');
  assert(usualRequest('Show me my usual'));
  for (const prompt of ['Reorder my usual', 'Cancel my usual', 'Confirm', 'My usual under 300']) {
    assert.equal(usualRequest(prompt), undefined);
  }
});
