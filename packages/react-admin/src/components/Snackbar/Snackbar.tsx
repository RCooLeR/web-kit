// A short message at the foot of the screen with one thing to do about it, such as "Undo" after a
// removal. It leaves on its own, but not while the pointer or the focus is on it.
import { useEffect, useEffectEvent, useState, type ReactNode } from "react";

export interface SnackbarNotice {
  /** Changes with every new message, so a repeated text is shown and timed again. */
  id: string | number;
  message: ReactNode;
  action?: { label: string; onSelect: () => void } | undefined;
}

export interface SnackbarProps {
  /** The message shown, or null. Keep the component mounted: that is what gets it read out. */
  notice: SnackbarNotice | null;
  onDismiss: () => void;
  /** Accessible name of the close button. */
  dismissLabel?: string | undefined;
  /** How long a message stays, in milliseconds; 8000 when omitted, 0 until dismissed. */
  duration?: number | undefined;
}

export const DEFAULT_SNACKBAR_MS = 8000;

export function Snackbar({
  notice,
  onDismiss,
  dismissLabel = "Dismiss this notice",
  duration = DEFAULT_SNACKBAR_MS,
}: SnackbarProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const dismiss = useEffectEvent(onDismiss);
  const id = notice?.id;
  const held = hovered || focused;
  // A message that left took the pointer and the focus with it.
  if (notice === null && held) {
    setHovered(false);
    setFocused(false);
  }

  useEffect(() => {
    if (id === undefined || held || duration <= 0) return undefined;
    const timer = window.setTimeout(() => dismiss(), duration);
    return () => window.clearTimeout(timer);
  }, [id, held, duration]);

  return (
    <div className="rc-snackbar-region" role="status">
      {notice && (
        <div
          className="rc-snackbar"
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          <span className="rc-snackbar-message">{notice.message}</span>
          {notice.action && (
            <button
              type="button"
              className="rc-snackbar-action"
              onClick={() => {
                // Dismissed first, so an action that shows its own message keeps it.
                onDismiss();
                notice.action?.onSelect();
              }}
            >
              {notice.action.label}
            </button>
          )}
          <button
            type="button"
            className="rc-snackbar-dismiss"
            aria-label={dismissLabel}
            onClick={onDismiss}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
