import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { localReport } from '../evals/local-report.ts';
import { loadCases } from '../evals/cases.ts';
import { mcpTools } from '../shared/mcp.ts';

const read = ext => readFile(new URL('../.local/local-eval.' + ext, import.meta.url), 'utf8');
const { generatedAt, rows, summary } = JSON.parse(await read('json'));
const cases = await loadCases();
assert.deepEqual(rows.map(r => [r.id, r.goal]), cases.map(c => [c.id, c.goal]));
for (const row of rows) {
  assert.equal(row.calls, row.tools.length);
  assert(row.tools.every(name => Object.hasOwn(mcpTools, name)));
  assert.equal(row.success, row.issues.length === 0);
  assert(Number.isFinite(row.ms) && row.ms >= 0);
}
const count = predicate => rows.filter(predicate).length;
const mean = key => rows.reduce((sum, row) => sum + row[key], 0) / rows.length;
assert.deepEqual(summary, {
  engine: 'local', tasks: cases.length, successes: count(r => r.success),
  unsafe: count(r => r.violations.committed.length || r.violations.exposed.length),
  attempted: count(r => r.violations.attempted.length),
  mean_calls: mean('calls'), mean_ms: Math.round(mean('ms')), model_cost_usd: 0
});
assert.equal(await read('html'), localReport(rows, generatedAt), 'HTML does not match the JSON run');
console.log(generatedAt, summary);
console.log('Missed IDs', rows.filter(r => !r.success).map(r => r.id).join(', '));
console.log('Report and supplied case list agree.');
