// A row that opens to its settings: a header with an optional drag handle, number and tools, and a
// body that stays mounted while closed, so its inputs keep their state and can be focused when
// they turn out to be wrong. A closed row opens by itself when the browser finds a control inside
// it invalid, and on revealRow.
import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

const REVEAL_EVENT = "rc-reveal";

/**
 * Opens every closed CollapsibleRow around an element, so it can be focused or scrolled to right
 * after: for a link to a row, or a problem the app found itself.
 */
export function revealRow(element: Element): void {
  element.dispatchEvent(new CustomEvent(REVEAL_EVENT, { bubbles: true }));
}

export interface CollapsibleRowProps {
  title: ReactNode;
  open: boolean;
  /** Opens or closes the row. */
  onToggle: () => void;
  /**
   * Opens a closed row that has to show, for an invalid control inside it or revealRow; onToggle is
   * called when omitted. Give it when the app may be opening the row for the same reason.
   */
  onReveal?: (() => void) | undefined;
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
  /**
   * Makes the whole row, header tools and body, a group: true names it by its title, and a text is
   * its name, for rows whose titles repeat.
   */
  group?: boolean | string | undefined;
  id?: string | undefined;
  className?: string | undefined;
}

export function CollapsibleRow({
  title,
  open,
  onToggle,
  onReveal,
  children,
  handle,
  marker,
  summary,
  meta,
  actions,
  invalid,
  invalidLabel,
  group,
  id,
  className,
}: CollapsibleRowProps) {
  const bodyId = useId();
  const titleId = useId();
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const reveal = useEffectEvent((event: Event) => {
    const panel = body.current;
    if (!panel?.hidden || !panel.contains(event.target as Node)) return;
    // Shown at once: the browser focuses an invalid control, and a caller of revealRow its target,
    // before React renders the open row. Further events then find it shown and toggle nothing.
    panel.hidden = false;
    (onReveal ?? onToggle)();
  });

  useEffect(() => {
    const row = root.current;
    if (!row) return undefined;
    const listener = (event: Event) => reveal(event);
    // "invalid" does not bubble, so it is heard on the way down: an outer row opens first.
    row.addEventListener("invalid", listener, true);
    row.addEventListener(REVEAL_EVENT, listener);
    return () => {
      row.removeEventListener("invalid", listener, true);
      row.removeEventListener(REVEAL_EVENT, listener);
    };
  }, []);

  return (
    <div
      ref={root}
      id={id}
      className={cx("rc-collapse", open && "is-open", invalid && "is-invalid", className)}
      role={group ? "group" : undefined}
      aria-label={typeof group === "string" && group !== "" ? group : undefined}
      aria-labelledby={group === true ? titleId : undefined}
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
          <span id={titleId} className="rc-collapse-title">
            {title}
          </span>
          {!open && summary !== undefined && <span className="rc-collapse-summary">{summary}</span>}
          {invalid && invalidLabel !== undefined && (
            <span className="rc-visually-hidden">{invalidLabel}</span>
          )}
        </button>
        {meta !== undefined && <span className="rc-collapse-meta">{meta}</span>}
        {actions !== undefined && <div className="rc-collapse-actions">{actions}</div>}
      </div>
      <div ref={body} id={bodyId} className="rc-collapse-body" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
