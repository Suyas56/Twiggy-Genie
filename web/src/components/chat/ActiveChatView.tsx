import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { ChatTurnDto, ProfileDto, ShoppingConstraintsDto } from '../../types/contracts';
import { Button } from '../ui';
import { ConstraintsStrip } from './ConstraintsStrip';
import { ChatMessage, type ChatMessageProps } from './ChatMessage';

export interface ActiveChatViewProps extends Omit<ChatMessageProps, 'turn' | 'latestPromptId'> {
  turns: ChatTurnDto[];
  constraints?: ShoppingConstraintsDto;
  profile: ProfileDto;
  onEditPreferences: () => void;
  hasEarlierTurns?: boolean;
  loadingEarlier?: boolean;
  onLoadEarlier?: () => void;
  recoveryPreviewId?: string;
  onRecoverPlacement: (id: string) => void;
  onRequestFreshReview: () => void;
}

// History pages are prepended. Look backwards without allocating another history.
function latestApproval(turns: ChatTurnDto[]) {
  for (let i = turns.length - 1; i >= 0; i--) {
    const frames = turns[i]!.events;
    for (let j = frames.length - 1; j >= 0; j--) {
      const { event } = frames[j]!;
      if (event.type === 'high_value_approval' || event.type === 'preview') {
        return event.preview.prompt_id;
      }
    }
  }
  return undefined;
}

export function ActiveChatView({
  turns, constraints, hasEarlierTurns, loadingEarlier, onLoadEarlier,
  recoveryPreviewId, onRecoverPlacement, onRequestFreshReview, ...message
}: ActiveChatViewProps) {
  const latestPromptId = latestApproval(turns);
  const requestReview = recoveryPreviewId ? undefined : onRequestFreshReview;
  return (
    <div className="chat-inner">
      <ConstraintsStrip constraints={constraints} onEdit={message.onEditPreferences} profile={message.profile} />
      {hasEarlierTurns && onLoadEarlier && (
        <div style={{ textAlign: 'center' }}>
          <Button size="sm" variant="secondary" onClick={onLoadEarlier}
            disabled={loadingEarlier} aria-busy={loadingEarlier}>
            {loadingEarlier ? 'Loading earlier messages…' : 'Load earlier messages'}
          </Button>
        </div>
      )}
      {turns.map(turn => (
        <ChatMessage {...message} key={turn.message_id} turn={turn}
          latestPromptId={latestPromptId} onRequestFreshReview={requestReview} />
      ))}
      {recoveryPreviewId && (
        <div role="alert" className="inline-banner inline-banner--warn"
          style={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <AlertTriangle aria-hidden="true" size={16} />
          <span style={{ flex: '1 1 220px' }}>
            We couldn’t confirm whether your order went through. Check its status before ordering again.
          </span>
          <Button size="sm" variant="haldi" disabled={message.actionsDisabled}
            onClick={() => onRecoverPlacement(recoveryPreviewId)}>
            <RefreshCw aria-hidden="true" size={14} />
            Recover order status
          </Button>
        </div>
      )}
    </div>
  );
}
