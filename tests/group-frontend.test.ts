import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInvitationUrl, parseInvitationFragment } from '../web/src/utils/group-invite.ts';
import { parseGroupStreamRecord } from '../web/src/api/group-stream.ts';

test('parseInvitationFragment accepts exact /groups/join#<43-char-token> and rejects invalid forms', () => {
  const validToken = 'A'.repeat(43);
  assert.equal(parseInvitationFragment('/groups/join', `#${validToken}`), validToken);
  assert.equal(parseInvitationFragment('/groups/join/', `#${validToken}`), validToken);
  assert.equal(parseInvitationFragment('/other', `#${validToken}`), null);
  assert.equal(parseInvitationFragment('/groups/join', '#too-short'), null);
  assert.equal(parseInvitationFragment('/groups/join', `#${'A'.repeat(44)}`), null);
  assert.equal(parseInvitationFragment('/groups/join', ''), null);
  assert.equal(buildInvitationUrl('https://twiggy.example', `/groups/join#${validToken}`), `https://twiggy.example/groups/join#${validToken}`);
});

test('parseGroupStreamRecord parses valid frames, ignores comments, and rejects mismatches or leaked fields', () => {
  assert.equal(parseGroupStreamRecord(': heartbeat\n'), null);

  const frame = {
    id: '11111111-1111-4111-8111-111111111111:4:OPEN',
    group_id: '11111111-1111-4111-8111-111111111111',
    revision: 4,
    status: 'OPEN',
    event: { type: 'updated', at: '2026-12-22T12:00:00.000Z' }
  };
  const parsed = parseGroupStreamRecord(
    `id: ${frame.id}\nevent: updated\ndata: ${JSON.stringify(frame)}`
  );
  assert.deepEqual(parsed, frame);

  assert.throws(() => parseGroupStreamRecord(
    `id: wrong\nevent: updated\ndata: ${JSON.stringify(frame)}`
  ));
  assert.throws(() => parseGroupStreamRecord(
    `id: ${frame.id}\nevent: updated\ndata: ${JSON.stringify({ ...frame, address: 'secret' })}`
  ));
  assert.throws(() => parseGroupStreamRecord('id: x\nevent: updated\ndata: not-json'));
});

test('group list requests across a cookie change have independent responses', async t => {
  const { groupApi } = await import('../web/src/api/group-client.ts');
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => Response.json({ groups: [{ id: String(++calls) }] }));
  const [previous, current] = await Promise.all([groupApi.list(), groupApi.list()]);
  assert.equal(previous.groups[0].id, '1');
  assert.equal(current.groups[0].id, '2');
});

test('group stream rejects an oversized incomplete event before reading more', async t => {
  const { GroupStreamManager } = await import('../web/src/api/group-stream.ts');
  let reads = 0;
  t.mock.method(globalThis, 'fetch', async () => new Response(new ReadableStream({
    pull(controller) {
      if (++reads > 1) controller.close();
      else controller.enqueue(new Uint8Array(128 * 1024 + 1).fill(65));
    }
  }, { highWaterMark: 0 }), { headers: { 'Content-Type': 'text/event-stream' } }));
  let finish!: () => void;
  const stopped = new Promise<void>(resolve => { finish = resolve; });
  const manager = new GroupStreamManager({
    maxRetries: 0, onFrame: () => assert.fail(), onAccessRevoked: () => assert.fail(),
    onAuthExpired: () => assert.fail(), onStateChange: state => { if (state === 'paused') finish(); }
  });
  t.after(() => manager.reset());
  manager.connect('11111111-1111-4111-8111-111111111111');
  await stopped;
  assert.equal(reads, 1);
});

