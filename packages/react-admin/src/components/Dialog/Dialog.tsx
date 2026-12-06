// A modal dialog in the admin look: focus kept inside while open, Escape, the close button and a
// press on the dimmed page close it. The Modal of @rcooler/react-ui is the same thing in kit.css.
import { useId, useRef, type ReactNode } from "react";

import { cx, pressedBackdrop, useFocusTrap } from "@rcooler/react-ui";

export interface DialogProps {
  /** Whether the dialog is shown. A closed dialog renders nothing. */
  open: boolean;
  title: ReactNode;
  /** Called on Escape, on the close button and on a press on the backdrop. */
  onClose: () => void;
  children: ReactNode;
  /** Buttons at the bottom; omitted for a dialog without a footer. */
  footer?: ReactNode;
  /** Accessible name of the close button. */
  closeLabel?: string | undefined;
  /** Narrower or wider than the default 600 px. */
  size?: "small" | "large" | undefined;
  className?: string | undefined;
}

export function Dialog({
  open,
  title,
  onClose,
  children,
  footer,
  closeLabel = "Close",
  size,
  className,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(open, panelRef, onClose);
  if (!open) return null;
  return (
    <div
      className="rc-dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (pressedBackdrop(event)) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={cx("rc-dialog", size && `is-${size}`, className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="rc-dialog-header">
          <h2 className="rc-dialog-title" id={titleId}>
            {title}
          </h2>
          <button
            type="button"
            className="rc-dialog-close"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="rc-dialog-body">{children}</div>
        {footer !== undefined && footer !== null && footer !== false && (
          <div className="rc-dialog-footer">{footer}</div>
        )}
      </div>
    </div>
  );
}
