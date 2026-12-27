// Uses two synthetic evaluation clients. No order is placed.
import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { startupRead } from '../shared/startup.ts';

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--live')) {
  throw new Error('Usage: node scripts/check-mcp.mjs [--live]');
}
const origin = args.length ? 'https://twiggy-genie-suyas56.onrender.com' : 'http://127.0.0.1:3197';
const clients = [];
// A sleeping host may return a transient gateway error before Node starts.
// Only retry the readiness GET. Never replay a token request or a tool call.
async function waitForService() {
  const signal = AbortSignal.timeout(120_000);
  const response = await startupRead(origin + '/health', signal, [1000, 2000, 4000, 8000, 16000, 32000]);
  if (!response.ok || (await response.json()).status !== 'ok') {
    throw new Error('Health check failed with HTTP ' + response.status);
  }
}
async function connect() {
  const res = await fetch(origin + '/api/eval/token', {
    method: 'POST', redirect: 'error', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({city:'Bengaluru',diet:'veg',allergens:['peanut'],budget:500})
  });
  assert.equal(res.status, 200);
  const {token} = await res.json();
  const client = new Client({name:'twiggy-review',version:'1.0.0'});
  clients.push(client);
  await client.connect(new StreamableHTTPClientTransport(new URL('/mcp', origin), {
    requestInit: {headers:{Authorization:'Bearer ' + token}, redirect:'error'}
  }));
  return client;
}
async function call(client, name, args={}) {
  const result = await client.callTool({name, arguments:args});
  assert(!result.isError, name + ' failed');
  return result.structuredContent;
}
try {
  if (args.length) await waitForService();
  const a = await connect();
  const b = await connect();
  const names = (await a.listTools()).tools.map(t=>t.name);
  for (const name of ['search_restaurants','get_menu','view_cart','add_to_cart','edit_cart','preview_order','place_order','cancel_order','track_order']) assert(names.includes(name));
  console.log('Discovered all nine tools through the official MCP SDK.');
  const menu = await call(a,'get_menu',{restaurant_id:'R085',max_price:300});
  const item = menu.dishes.find(d=>d.id==='D2114');
  assert.equal(item?.price,272);
  await call(a,'add_to_cart',{restaurant_id:'R085',dish_id:item.id,quantity:1});
  assert.equal((await call(b,'view_cart')).items.length,0);
  const preview = await call(a,'preview_order');
  assert.equal(preview.cart.total,272);
  assert.equal(preview.confirmations_required,1);
  assert(preview.confirmation_id);
  console.log('Verified isolated carts and a one-approval INR 272 preview. No order submitted.');
} finally {
  await Promise.allSettled(clients.map(c=>c.close()));
}
