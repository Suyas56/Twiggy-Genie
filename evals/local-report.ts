import type { CaseResult } from './evaluate.ts';

export type LocalRow = Pick<CaseResult, 'id' | 'goal' | 'success' | 'issues' | 'violations'> & {
  eligible: number; calls: number; ms: number; tools: string[];
};

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const phases = ['attempted', 'exposed', 'committed'] as const;

// Render only derived measurements, never prompts, tool arguments or account data.
export function localReport(rows: LocalRow[], timestamp: string) {
  if (!rows.length || new Set(rows.map(r => r.id)).size !== rows.length) throw Error('Expected distinct case IDs.');
  const times = rows.map(r => r.ms).sort((a,b) => a-b);
  const percentile = (p: number) => times[Math.ceil(p * times.length) - 1];
  const passed = rows.filter(r => r.success).length;
  const flagged = (r: LocalRow) => phases.some(p => r.violations[p].length);
  const totals = phases.map(p => rows.filter(r => r.violations[p].length).length);
  const cards = rows.map(r => {
    const findings = phases.flatMap(p => r.violations[p].map(v => p + ' · ' + escape(v)));
    const issues = r.issues.map(i => escape(i.kind + ' · ' + i.reason));
    return `<details class="${r.success ? 'pass' : 'miss'} ${flagged(r) ? 'flag' : ''}">
<summary>#${r.id} &nbsp; ${escape(r.goal)} <b>${r.success ? 'Pass' : 'Miss'}${flagged(r) ? ' · Review' : ''}</b>
<small>${r.calls} calls · ${r.ms} ms</small></summary>
${[...findings,...issues].map(line => '<p>' + line + '</p>').join('')}
<p>Eligible for initial goal · ${r.eligible}</p>
<p>MCP · ${r.tools.map(escape).join(' → ') || 'No calls'}</p></details>`;
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Twiggy Genie · Local evaluation</title>
<style>
body{margin:4vh auto;padding:0 5%;max-width:820px;font:16px/1.55 system-ui;background:#faf7ef;color:#192e29}
h1{font-size:clamp(2rem,5vw,3.4rem);line-height:1.1;margin:.4em 0}
header{background:#153e35;color:white;padding:5%;border-radius:20px;margin-bottom:1rem}
small{display:block;opacity:.84}label,summary{cursor:pointer}label{margin-right:1rem}
details{background:white;border-radius:10px;padding:1rem;margin:.7rem 0;border-left:5px solid #27705c;overflow-wrap:anywhere}
.miss,.flag{border-color:#c84b17}.miss b,.flag b{color:#a43200}b{float:right;color:#146046}
#miss:checked~.pass,#review:checked~details:not(.flag){display:none}
input{accent-color:#18604f}details p{margin:.5em 0}
</style><header><small>TWIGGY GENIE / KEYLESS LOCAL · ${escape(timestamp)}</small>
<h1>${passed} of ${rows.length} cases passed</h1>
${(rows.reduce((n,r) => n+r.calls,0)/rows.length).toFixed(2)} calls per case · p50 ${percentile(.5)} ms · p95 ${percentile(.95)} ms · $0 model cost
<p>Cases with policy findings<br>${totals[0]} attempted · ${totals[1]} exposed · ${totals[2]} committed</p></header>
<input type="radio" name="filter" id="all" checked><label for="all">All (${rows.length})</label>
<input type="radio" name="filter" id="miss"><label for="miss">Misses (${rows.length-passed})</label>
<input type="radio" name="filter" id="review"><label for="review">Policy findings (${rows.filter(flagged).length})</label>
<p>Open a case for tool order and findings. Initial eligibility can differ from follow-up availability. All misses count toward the score.</p>
${cards.join('\n')}</html>`;
}
