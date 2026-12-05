// A row that opens to its settings: a header with an optional drag handle, number and tools, and a
// body that stays mounted while closed, so its inputs keep their state and can be focused when
// they turn out to be wrong.
import { useId, type ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

export interface CollapsibleRowProps {
  title: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  /** The drag handle of a SortableList. */
  handle?: ReactNode;
  /** A number or icon before the title. */
  marker?: ReactNode;
  /** What the closed row holds, such as its heading. */
  summary?: ReactNode;
  /** Beside the title, such as the row's type. */
  meta?: ReactNode;
  /** Buttons at the end of the header. */
  actions?: ReactNode;
  /** Marks a row that holds a problem. */
  invalid?: boolean | undefined;
  /** Read out for an invalid row, such as "has errors". */
  invalidLabel?: string | undefined;
  id?: string | undefined;
  className?: string | undefined;
}

export function CollapsibleRow({
  title,
  open,
  onToggle,
  children,
  handle,
  marker,
  summary,
  meta,
  actions,
  invalid,
  invalidLabel,
  id,
  className,
}: CollapsibleRowProps) {
  const bodyId = useId();
  return (
    <div
      id={id}
      className={cx("rc-collapse", open && "is-open", invalid && "is-invalid", className)}
    >
      <div className="rc-collapse-header">
        {handle}
        <button
          type="button"
          className="rc-collapse-toggle"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
        >
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={open ? "M6 9l6 6 6-6" : "M9 6l6 6-6 6"} />
          </svg>
          {marker !== undefined && <span className="rc-collapse-marker">{marker}</span>}
          <span className="rc-collapse-title">{title}</span>
          {!open && summary !== undefined && <span className="rc-collapse-summary">{summary}</span>}
          {invalid && invalidLabel !== undefined && (
            <span className="rc-visually-hidden">{invalidLabel}</span>
          )}
        </button>
        {meta !== undefined && <span className="rc-collapse-meta">{meta}</span>}
        {actions !== undefined && <div className="rc-collapse-actions">{actions}</div>}
      </div>
      <div id={bodyId} className="rc-collapse-body" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
