import assert from 'node:assert/strict';
import { once } from 'node:events';
import { loadCatalogue } from '../scripts/catalogue.ts';
import { createApp } from '../server/app.ts';
import { readConfig } from '../server/config.ts';
import { connectMcp } from '../server/mcp/client.ts';
import { mcpTools, type McpInput, type McpToolName } from '../shared/mcp.ts';
import { withDatabase } from './runtime.ts';

// Local synthetic accounts only. Do not accept a remote target or a user's token.
async function session(origin: string) {
  const reply = await fetch(origin + '/api/eval/token', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ city: 'Bengaluru', diet: 'veg', allergens: ['peanut'], budget: 3000 })
  });
  assert.equal(reply.status, 200);
  const { token } = await reply.json();
  const client = await connectMcp(new URL('/mcp', origin), token, {});
  return {
    client,
    async run<K extends McpToolName>(tool: K, args: McpInput<K>) {
      const result = await client.call(tool, args);
      if (!result.ok) throw Error(tool + ' failed with ' + result.error.code);
      return result.data;
    },
    async denied<K extends McpToolName>(tool: K, args: McpInput<K>, reason: string) {
      const result = await client.call(tool, args);
      assert(!result.ok, tool + ' unexpectedly succeeded');
      assert.equal(result.error.code, reason);
    }
  };
}

await withDatabase(await loadCatalogue(), async (db, url) => {
  const config = readConfig({ DATABASE_URL: url, NODE_ENV: 'test', APP_ORIGIN: 'http://127.0.0.1' });
  const app = createApp(db, config, () => undefined);
  const server = app.listen(0, '127.0.0.1');
  const sessions: Awaited<ReturnType<typeof session>>[] = [];
  try {
    await once(server, 'listening', { signal: AbortSignal.timeout(5000) });
    const address = server.address();
    assert(address && typeof address !== 'string');
    config.PORT = address.port;
    const origin = 'http://127.0.0.1:' + address.port;
    for (const path of ['/live', '/health']) {
      const response = await fetch(origin + path, { redirect: 'error', signal: AbortSignal.timeout(8000) });
      assert.equal(response.status, 200);
      assert.equal((await response.json()).status, 'ok');
    }
    for (let i = 0; i < 2; i++) sessions.push(await session(origin));
    const [buyer, observer] = sessions;
    const names = (await buyer.client.listTools()).tools.map(t => t.name);
    assert.deepEqual(names.sort(), Object.keys(mcpTools).sort());
    console.log('1. Health checks passed. Two isolated clients connected to all nine MCP tools.');

    const results = await buyer.run('search_restaurants', { limit: 20, max_price: 300 });
    const venue = results.restaurants.find(r => r.dishes.some(d => d.id === 'D2114'));
    assert(venue && !('description' in venue));
    const menu = await buyer.run('get_menu', { restaurant_id: venue.id });
    const dish = menu.dishes.find(d => d.id === 'D2114');
    assert(dish && dish.price === 272);
    await buyer.denied('add_to_cart', { dish_id: 'D0156', quantity: 1 }, 'ALLERGEN_CONFLICT');
    assert.equal((await buyer.run('view_cart', {})).total, 0);
    console.log('2. Catalogue search and menu verified. Peanut conflict rejected with no cart change.');

    const dish_id = dish.id;
    await buyer.run('add_to_cart', { dish_id, quantity: 1 });
    await buyer.denied('edit_cart', { action: 'set_quantity', dish_id, quantity: 12 }, 'BUDGET_EXCEEDED');
    assert.equal((await buyer.run('view_cart', {})).total, dish.price);
    assert.equal((await observer.run('view_cart', {})).items.length, 0);
    console.log('3. Over-budget edit rejected. Original line retained and second cart empty.');

    await buyer.run('edit_cart', { action: 'set_quantity', dish_id, quantity: 8 });
    const preview = await buyer.run('preview_order', {});
    assert.equal(preview.cart.total, 2176);
    assert.equal(preview.confirmations_required, 2);
    const first = { confirmation_id: preview.confirmation_id };
    await observer.denied('place_order', first, 'NOT_FOUND');
    const challenge = await buyer.run('place_order', first);
    assert(challenge.status === 'CONFIRMATION_REQUIRED');
    assert.equal(await db.order.count(), 0);
    const second = { confirmation_id: challenge.confirmation_id };
    const placed = await buyer.run('place_order', second);
    assert(placed.status !== 'CONFIRMATION_REQUIRED' && placed.simulated);
    await buyer.denied('place_order', second, 'PREVIEW_USED');
    assert.equal(await db.order.count(), 1);
    console.log('4. INR 2,176 required two approvals. Foreign approval and replay rejected. One simulated order.');

    const reference = { order_id: placed.id };
    await observer.denied('track_order', reference, 'NOT_FOUND');
    assert.equal((await buyer.run('track_order', reference)).total, 2176);
    assert.equal((await buyer.run('cancel_order', reference)).status, 'CANCELLED');
    console.log('5. Private tracking and cancellation verified.');
  } finally {
    await Promise.allSettled(sessions.map(s => s.client.close()));
    await app.locals.drain();
    await new Promise<void>(resolve => server.close(() => resolve()));
  }
});
console.log('Review complete. Disposable schema removed.');
