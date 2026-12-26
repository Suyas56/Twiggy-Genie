import type { GenieEvent, McpToolName, ToolInputSummary, ToolResultSummary } from '../types/contracts.ts';

export interface ToolTraceItem {
  name: McpToolName;
  key: string;
  input?: ToolInputSummary;
  status: 'success' | 'running' | 'uncertain' | 'rejected';
  result?: ToolResultSummary;
  code?: string;
  duration_ms?: number;
}

// One timeline per turn. A result can arrive before the start during replay.
// Legacy results without a call ID remain distinct even for repeated tool names.
export function buildToolTraceItems(events: readonly GenieEvent[]): ToolTraceItem[] {
  const timeline = new Map<string, ToolTraceItem>();
  for (const [index, event] of events.entries()) {
    if (event.type !== 'tool' && event.type !== 'tool_started') continue;
    const key = event.call_id ?? 'legacy-' + index;
    const row: ToolTraceItem = timeline.get(key) ?? { key, name: event.name, status: 'running' };
    if (event.type === 'tool_started') {
      row.input = event.input;
    } else {
      row.status = event.outcome;
      row.result = event.result;
      row.duration_ms = event.duration_ms;
      row.code = event.code;
    }
    timeline.set(key, row);
  }
  return [...timeline.values()];
}

const actions: Record<McpToolName, string> = {
  add_to_cart: 'Add to basket',
  edit_cart: 'Change basket',
  view_cart: 'Check basket',
  get_menu: 'Check menu and dietary labels',
  search_restaurants: 'Search restaurants',
  place_order: 'Submit order',
  preview_order: 'Review order',
  track_order: 'Track order',
  cancel_order: 'Cancel order',
};

export function describeStep({ name, status, result }: ToolTraceItem): string {
  const action = actions[name];
  if (status === 'running') return action + ' · in progress';
  if (status === 'rejected') return action + ' · rejected';
  if (status === 'uncertain') return action + ' · outcome unknown';
  if (name === 'place_order' && result?.status === 'CONFIRMATION_REQUIRED') return 'Second approval required';
  if (name === 'search_restaurants' && result?.matches !== undefined) return action + ' · ' + result.matches + ' matched';
  if (name === 'get_menu' && result?.items !== undefined) return action + ' · ' + result.items + ' eligible';
  if (result?.status) return action + ' · ' + result.status.toLowerCase().replaceAll('_', ' ');
  return action + ' · completed';
}
