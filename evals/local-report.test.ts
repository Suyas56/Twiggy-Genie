import assert from 'node:assert/strict';
import test from 'node:test';
import { localReport, type LocalRow } from './local-report.ts';

test('report counts distinct affected cases, escapes untrusted text and keeps misses visible', () => {
  const row: LocalRow = { id: 1, goal: 'dessert', success: false, eligible: 0, calls: 1, ms: 600,
    tools: ['get_menu'], issues: [{kind: 'catalogue', reason: '<script>alert(1)</script>'}],
    violations: { attempted: ['budget','diet'], exposed: [], committed: [] } };
  const other = { ...row, id: 2, success: true, issues: [], ms: 100,
    violations: { attempted: [], exposed: [], committed: [] } };
  const html = localReport([row, other], 'test');
  assert.match(html, /1 of 2 cases passed/);
  assert.match(html, /1 attempted · 0 exposed · 0 committed/);
  assert.match(html, /p50 100 ms · p95 600 ms/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /get_menu/);
  assert.throws(() => localReport([row, row], 'test'));
  assert.throws(() => localReport([], 'test'));
});
