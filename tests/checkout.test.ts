import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueEvents, nextTransitionAt, scheduleOrder } from '../server/commerce/lifecycle.ts';
import { previewInput, orderId, placeOrderInput } from '../shared/checkout.ts';

test('preview and placement reject injected account, amount and consent fields', () => {
  const ticket = { confirmation_id: 'Az0-_'.repeat(8) + 'Q2a' };
  assert.deepEqual(previewInput.parse({}), {});
  assert.deepEqual(placeOrderInput.parse(ticket), ticket);
  for (const extra of [{ user_id: 'outsider' }, { total: 0 }, { high_value_confirmed: true }, { price: 1 }]) {
    assert.equal(previewInput.safeParse(extra).success, false);
    assert.equal(placeOrderInput.safeParse({ ...ticket, ...extra }).success, false);
  }
  assert.equal(placeOrderInput.safeParse({}).success, false);
  for (const confirmation_id of ['', 'x'.repeat(42), 'x'.repeat(44), 'x'.repeat(42) + '+']) {
    assert.equal(placeOrderInput.safeParse({ confirmation_id }).success, false);
  }
  const uuid = '7504992f-a560-49ea-b840-7158ed37b264';
  assert.equal(orderId.parse(uuid), uuid);
  for (const invalid of ['O001', ticket.confirmation_id, uuid.slice(1)]) {
    assert.equal(orderId.safeParse(invalid).success, false);
  }
});

const start = new Date('2026-06-30T23:59:59.500Z');
const at = (ms: number) => new Date(start.valueOf() + ms);
const stages = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'] as const;

for (const [prep, eta, dispatch, arrival] of [[12, 12, 17, 18], [12, 20, 17, 25], [0, 0, 6, 7]] as const) {
  test(`checkout clock with prep ${prep} and ETA ${eta} resumes from every persisted stage`, () => {
    const deadlines = [0, 2, 5, dispatch, arrival].map(seconds => at(seconds * 1000));
    const timeline = stages.map((status, i) => ({ status, occurred_at: deadlines[i] }));
    const schedule = { created_at: start, ...scheduleOrder(start, prep, eta) };
    for (const [index, status] of stages.entries()) {
      const snapshot = { ...schedule, status };
      const pending = timeline.slice(index + 1);
      assert.deepEqual(nextTransitionAt(snapshot), pending[0]?.occurred_at ?? null);
      assert.deepEqual(dueEvents(snapshot, at(-1)), []);
      assert.deepEqual(dueEvents(snapshot, at(60000)), pending);
      for (const [n, milestone] of pending.entries()) {
        const before = new Date(milestone.occurred_at!.valueOf() - 1);
        assert.deepEqual(dueEvents(snapshot, before), pending.slice(0, n));
        assert.deepEqual(dueEvents(snapshot, milestone.occurred_at!), pending.slice(0, n + 1));
      }
    }
    const stopped = { ...schedule, status: 'CANCELLED' as const };
    assert.equal(nextTransitionAt(stopped), null);
    assert.deepEqual(dueEvents(stopped, at(60000)), []);
  });
}
