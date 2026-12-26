export function previewClock(expiresAt: string, now: number) {
  const remaining = Date.parse(expiresAt) - now;
  if (!Number.isFinite(remaining)) return { label: 'Unknown expiry', delay: 0 };
  if (remaining <= 0) return { label: 'Expired', delay: 0 };

  const seconds = Math.ceil(remaining / 1000);
  const clock = Math.trunc(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  return { label: 'Expires in ' + clock, delay: remaining - (seconds - 1) * 1000 };
}
