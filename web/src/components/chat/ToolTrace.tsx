import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp, HelpCircle, Loader2, Terminal } from 'lucide-react';
import { describeStep, type ToolTraceItem } from '../../utils/activity';
export { buildToolTraceItems, type ToolTraceItem } from '../../utils/activity';

export interface ToolTraceProps {
  items: ToolTraceItem[];
  defaultExpanded?: boolean;
}

const badges = {
  running: [Loader2, 'Running', 'orange'],
  success: [CheckCircle2, 'Completed', 'success-ink'],
  rejected: [AlertCircle, 'Rejected', 'danger'],
  uncertain: [HelpCircle, 'Outcome unknown', 'ink'],
} as const;

function Outcome({ state }: { state: ToolTraceItem['status'] }) {
  const [Icon, label, color] = badges[state];
  return <Icon size={15} role="img" aria-label={label}
    className={state === 'running' ? 'spin-slow' : undefined}
    style={{ flexShrink: 0, color: 'var(--color-' + color + ')' }} />;
}

function Step({ entry }: { entry: ToolTraceItem }) {
  const { input, result, duration_ms, code } = entry;
  return (
    <li className="tool-trace-row">
      <div className="tool-trace-row-main">
        <Outcome state={entry.status} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="tool-trace-desc">
            {describeStep(entry)} <span className="tool-trace-name">{entry.name}</span>
            {code && <span className="mono" style={{ color: 'var(--color-danger)', fontSize: 12 }}> {code}</span>}
          </div>
          {(input || result) && <pre className="tool-trace-details">{JSON.stringify({ input, result }, null, 2)}</pre>}
        </div>
      </div>
      <span className="tool-trace-duration tabular-nums">{duration_ms === undefined ? '…' : duration_ms + 'ms'}</span>
    </li>
  );
}

export function ToolTrace({ items, defaultExpanded = false }: ToolTraceProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultExpanded);
  if (!items.length) return null;

  const states = new Set(items.map(step => step.status));
  const elapsed = items.reduce((ms, step) => ms + (step.duration_ms ?? 0), 0);
  const Toggle = open ? ChevronUp : ChevronDown;
  return (
    <section className="tool-trace" aria-label="Genie MCP tool activity">
      <button type="button" aria-controls={open ? id : undefined} aria-expanded={open}
        className={open ? 'tool-trace-header tool-trace-header--expanded' : 'tool-trace-header'}
        onClick={() => setOpen(previous => !previous)}>
        <span className="tool-trace-title">
          <Terminal size={14} aria-hidden="true" /> Genie's Activity
          {Array.from(states, state => state === 'success' && states.size > 1
            ? null : <Outcome key={state} state={state} />)}
        </span>
        <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          <span className="tool-trace-meta tabular-nums">
            {items.length} {items.length === 1 ? 'step' : 'steps'}{elapsed ? ' · ' + elapsed + 'ms' : ''}
          </span>
          <Toggle size={15} aria-hidden="true" />
        </span>
      </button>
      {open && <ul id={id} className="tool-trace-list">{items.map(entry => <Step key={entry.key} entry={entry} />)}</ul>}
    </section>
  );
}
