import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui';

export interface MobileDrawerProps {
  title: string;
  children: ReactNode;
  side: 'left' | 'right';
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, ...panel }: MobileDrawerProps) {
  return open ? <DrawerSession {...panel} /> : null;
}

function DrawerSession({ children, onClose, side, title }: Omit<MobileDrawerProps, 'open'>) {
  const heading = useId();
  const surface = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = surface.current;
    if (!element) return;
    // At the layout.css desktop breakpoint both persistent panels take over.
    const compact = window.matchMedia('(max-width: 1179px)');
    if (!compact.matches) {
      onClose();
      return;
    }

    const dismissOnDesktop = () => {
      if (!compact.matches) onClose();
    };
    compact.addEventListener('change', dismissOnDesktop);
    // The close button is the first focusable control. Closing before React
    // detaches the dialog lets the browser restore focus to its opener.
    element.showModal();
    return () => {
      compact.removeEventListener('change', dismissOnDesktop);
      element.close();
    };
  }, [onClose]);

  return (
    <dialog
      aria-labelledby={heading}
      className="drawer-backdrop"
      ref={surface}
      onClick={({ target, currentTarget }) => {
        if (currentTarget === target) onClose();
      }}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={`drawer-panel drawer-panel--${side}`}>
        <div className="drawer-header">
          <h2 id={heading} style={{ fontWeight: 800, fontSize: 20 }}>{title}</h2>
          <Button iconOnly variant="ghost" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`}>
            <X aria-hidden="true" strokeWidth={2.4} size={22} />
          </Button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
