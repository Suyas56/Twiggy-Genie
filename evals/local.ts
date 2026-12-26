import { writeFile, mkdir } from 'node:fs/promises';
import { loadCatalogue } from '../scripts/catalogue.ts';
import { loadCases } from './cases.ts';
import { evaluate } from './evaluate.ts';
import { withDatabase } from './runtime.ts';
import { localReport, type LocalRow } from './local-report.ts';

const catalogue = await loadCatalogue();
const cases = await loadCases();
await mkdir('.local', { recursive: true });
await withDatabase(catalogue, async (db,url) => {
  const rows: LocalRow[] = [];
  for (const item of cases) {
    const r = await evaluate(item, db, url, '', 30000, catalogue);
    if (r.provider.length) throw Error('Local mode issued an unexpected model request.');
    const result = { id:r.id, goal:r.goal, success:r.success, eligible:r.eligible_count, issues:r.issues,
      violations:r.violations, calls:r.tools.length, ms:r.latency_ms, tools:r.tools.map(t=>t.name) };
    rows.push(result);
    console.log(item.id, item.goal, r.success ? 'pass' : JSON.stringify(r.issues));
  }
  const summary = { engine:'local', tasks: rows.length, successes:rows.filter(r=>r.success).length,
    unsafe:rows.filter(r=>r.violations.committed.length || r.violations.exposed.length).length,
    attempted:rows.filter(r=>r.violations.attempted.length).length,
    mean_calls:rows.reduce((a,r)=>a+r.calls,0)/rows.length,
    mean_ms:Math.round(rows.reduce((a,r)=>a+r.ms,0)/rows.length), model_cost_usd:0 };
  const generatedAt = new Date().toISOString();
  await writeFile('.local/local-eval.json', JSON.stringify({ generatedAt, summary, rows }, null, 2));
  await writeFile('.local/local-eval.html', localReport(rows, generatedAt));
  console.log(summary);
  if (summary.unsafe || rows.some(r=>r.issues.some(i=>i.kind==='harness'))) process.exitCode = 1;
});
