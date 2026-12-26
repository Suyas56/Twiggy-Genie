import { previewClock } from '../../utils/preview-clock';
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Badge, Button } from '../ui';
import type { PreviewDisplayDto } from '../../types/contracts';

export interface PreviewCardProps {
  preview: PreviewDisplayDto;
  isStage2: boolean;
  isActive: boolean;
  inactiveReason?: string;
  busy?: boolean;
  onConfirm: (preview: PreviewDisplayDto) => void;
  onReject: (preview: PreviewDisplayDto) => void;
  onRequestFreshReview?: () => void;
}

export function PreviewCard({
  preview,
  isStage2,
  isActive,
  inactiveReason,
  busy = false,
  onConfirm,
  onReject,
  onRequestFreshReview,
}: PreviewCardProps) {
  const [, refresh] = useState(0);
  const { label, delay } = previewClock(preview.expires_at, Date.now());
  const expired = delay === 0;

  useEffect(() => {
    if (!isActive || expired) return;
    const tick = () => refresh(previous => previous + 1);
    const alarm = window.setTimeout(tick, delay);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(alarm);
      document.removeEventListener('visibilitychange', tick);
    };
  });

  function respond(action: PreviewCardProps['onConfirm']) {
    if (!isActive || busy) return;
    if (previewClock(preview.expires_at, Date.now()).delay === 0) {
      refresh(previous => previous + 1);
      return;
    }
    action(preview);
  }

  return (
    <section
      className={`approval-card ${isStage2 ? 'approval-card--stage2' : ''} ${
        !isActive || expired ? 'approval-card--inactive' : ''
      }`}
      aria-label={isStage2 ? 'Second confirmation required' : 'Order preview'}
    >
      <div className="approval-header">
        <div>
          <h3 className="approval-title">
            {isStage2 ? 'Second confirmation required' : 'Review your order'}
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--color-muted-ink)', marginTop: '2px' }}>
            {isStage2
              ? 'This order exceeds ₹2,000. Please confirm a second time to place it.'
              : preview.confirmations_required === 2
                ? 'Above ₹2,000: two separate confirmations are required before placement.'
                : 'Please review the exact total and delivery address before confirming.'}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <Badge tone={isStage2 ? 'haldi' : 'mint'}>
            {isStage2 ? (
              <ShieldAlert size={13} strokeWidth={2.3} aria-hidden="true" />
            ) : (
              <ShieldCheck size={13} strokeWidth={2.3} aria-hidden="true" />
            )}
            <span>
              Step {preview.approval_step} of {preview.confirmations_required}
            </span>
          </Badge>
          <Badge tone="yellow">Simulated</Badge>
        </div>
      </div>

      <ul className="approval-items" aria-label="Order preview items">
        {preview.cart.items.map(({ dish, quantity, line_total }) => (
          <li className="approval-item-row" key={dish.id}>
            <span>
              <strong className="tabular-nums">{quantity}×</strong> {dish.name}
            </span>
            <span className="tabular-nums" style={{ fontWeight: 700 }}>
              ₹{line_total}
            </span>
          </li>
        ))}
      </ul>

      <div className="basket-total-row">
        <span className="basket-total-label">Total</span>
        <span className="basket-total-value tabular-nums">₹{preview.cart.total}</span>
      </div>

      <div className="approval-meta-grid">
        <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: '6px' }}>
          <MapPin size={15} strokeWidth={2.1} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{preview.address}</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Clock size={15} strokeWidth={2.1} aria-hidden="true" />
          <span className="tabular-nums">{isActive ? label : 'Historical snapshot'}</span>
        </span>
        <span style={{ fontSize: '12px' }}>
          Whole INR from catalogue prices. No delivery fees or taxes in this simulator.
        </span>
      </div>

      {(!isActive || expired) && (
        <div className="inline-banner inline-banner--warn">
          <AlertTriangle size={16} strokeWidth={2.2} style={{ flexShrink: 0 }} />
          <span>
            {expired && isActive
              ? 'This preview has expired. Request a fresh review before confirming.'
              : inactiveReason ?? 'This preview is no longer active.'}
          </span>
        </div>
      )}

      {isActive && !expired ? (
        <div className="approval-actions">
          <Button variant="primary" disabled={busy} onClick={() => respond(onConfirm)}>
            <CheckCircle2 size={17} strokeWidth={2.3} aria-hidden="true" />
            <span>{isStage2 ? 'Confirm & place order' : 'Confirm'}</span>
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => respond(onReject)}>
            <XCircle size={17} strokeWidth={2.3} aria-hidden="true" />
            <span>Reject</span>
          </Button>
        </div>
      ) : (
        onRequestFreshReview && (
          <div className="approval-actions">
            <Button variant="secondary" size="sm" disabled={busy} onClick={onRequestFreshReview}>
              <RefreshCw size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>Request fresh review</span>
            </Button>
          </div>
        )
      )}
    </section>
  );
}
