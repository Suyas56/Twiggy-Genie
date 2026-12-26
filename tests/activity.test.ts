import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildToolTraceItems, describeStep } from '../web/src/utils/activity.ts';

const start = { type: 'tool_started', name: 'add_to_cart', call_id: 'call-1', input: { quantity: 2 } } as const;
const refused = { type: 'tool', name: 'add_to_cart', call_id: 'call-1', outcome: 'rejected',
  code: 'BUDGET_EXCEEDED', duration_ms: 16 } as const;

test('a replayed start cannot erase a rejection or duplicate elapsed time', () => {
  for (const events of [[start, refused, start], [refused, start, refused]]) {
    const rows = buildToolTraceItems(events);
    assert.equal(rows.length, 1);
    const [row] = rows;
    assert.ok(row);
    assert.equal(row.duration_ms, 16);
    assert.deepEqual(row.input, start.input);
    assert.equal(row.code, refused.code);
    assert.match(describeStep(row), /rejected/);
  }
});

test('activity distinguishes pending and unknown outcomes from confirmed placement', () => {
  const order = { key: 'call-2', name: 'place_order' } as const;
  assert.match(describeStep({ ...order, status: 'running' }), /progress/);
  assert.match(describeStep({ ...order, status: 'uncertain' }), /unknown/);
  assert.match(describeStep({ ...order, status: 'success', result: { status: 'CONFIRMATION_REQUIRED' } }), /approval required/);
  assert.match(describeStep({ ...order, status: 'success', result: { status: 'PLACED' } }), /placed/);
});

test('separate legacy menu calls retain zero counts and their order', () => {
  const menu = { type: 'tool', name: 'get_menu', outcome: 'success', duration_ms: 0 } as const;
  const rows = buildToolTraceItems([0, 3].map(items => ({ ...menu, result: { items } })));
  assert.equal(new Set(rows.map(row => row.key)).size, 2);
  assert.deepEqual(rows.map(row => describeStep(row).split(' · ')[1]), ['0 eligible', '3 eligible']);
});
