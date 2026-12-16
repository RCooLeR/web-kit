// Postboxes (metaboxes): titled boxes on edit screens that collapse, move up and down and can be
// hidden through screen options. PostBox draws one box; PostBoxes draws a column of them in the
// reader's order; usePostBoxLayout keeps that order, the collapsed and the hidden boxes, and can
// remember them in the browser under a key the app chooses.
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

export interface PostBoxLabels {
  /** Accessible name of the collapse button: "Toggle panel: SEO". */
  toggle: (title: string) => string;
  moveUp: (title: string) => string;
  moveDown: (title: string) => string;
}

export const defaultPostBoxLabels: PostBoxLabels = {
  toggle: (title) => `Toggle panel: ${title}`,
  moveUp: (title) => `Move ${title} box up`,
  moveDown: (title) => `Move ${title} box down`,
};

export interface PostBoxProps {
  title: string;
  children: ReactNode;
  collapsed?: boolean | undefined;
  /** Shows the collapse button. */
  onToggle?: (() => void) | undefined;
  /** Hides the box while keeping its fields mounted. */
  hidden?: boolean | undefined;
  /** Makes a hidden or collapsed box visible when a field inside it is invalid. */
  onReveal?: (() => void) | undefined;
  /** Shows the move buttons; undefined at the first or last place disables that direction. */
  onMoveUp?: (() => void) | undefined;
  onMoveDown?: (() => void) | undefined;
  /** Shows move buttons even when neither direction is possible (a single box keeps its look). */
  movable?: boolean | undefined;
  /** More controls in the header, before the handle buttons. */
  actions?: ReactNode;
  labels?: Partial<PostBoxLabels> | undefined;
  id?: string | undefined;
  className?: string | undefined;
}

function Chevron({ up }: { up: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={up ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
    </svg>
  );
}

export function PostBox({
  title,
  children,
  collapsed = false,
  onToggle,
  hidden,
  onReveal,
  onMoveUp,
  onMoveDown,
  movable,
  actions,
  labels: given,
  id,
  className,
}: PostBoxProps) {
  const labels = { ...defaultPostBoxLabels, ...given };
  const generated = useId();
  const bodyId = `${id ?? generated}-body`;
  const bodyRef = useRef<HTMLDivElement>(null);
  const showMove = movable === true || onMoveUp !== undefined || onMoveDown !== undefined;
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);
  const movedBy = useRef<"up" | "down" | null>(null);
  // A box that reaches the top or the bottom disables the button just used, and the browser drops
  // its focus: it goes to the other move button, so a keyboard user stays on the box.
  useEffect(() => {
    const direction = movedBy.current;
    if (direction === null) return;
    movedBy.current = null;
    const used = direction === "up" ? upRef.current : downRef.current;
    const other = direction === "up" ? downRef.current : upRef.current;
    const focused = document.activeElement;
    if (used?.disabled && (focused === used || focused === document.body)) other?.focus();
  });
  return (
    <section
      id={id}
      className={cx("rc-postbox", collapsed && "is-collapsed", className)}
      aria-label={title}
      hidden={hidden}
      onInvalidCapture={(event) => {
        const box = event.currentTarget;
        const body = bodyRef.current;
        if (!onReveal || (!box.hidden && !body?.hidden)) return;
        // Native validation can focus the field before the parent renders the visible box.
        box.hidden = false;
        if (body) body.hidden = false;
        onReveal();
      }}
    >
      <div className="rc-postbox-header">
        <h2 className="rc-postbox-title">{title}</h2>
        {actions}
        {showMove && (
          <>
            <button
              ref={upRef}
              type="button"
              className="rc-postbox-handle"
              aria-label={labels.moveUp(title)}
              disabled={!onMoveUp}
              onClick={() => {
                movedBy.current = "up";
                onMoveUp?.();
              }}
            >
              <Chevron up />
            </button>
            <button
              ref={downRef}
              type="button"
              className="rc-postbox-handle"
              aria-label={labels.moveDown(title)}
              disabled={!onMoveDown}
              onClick={() => {
                movedBy.current = "down";
                onMoveDown?.();
              }}
            >
              <Chevron up={false} />
            </button>
          </>
        )}
        {onToggle && (
          <button
            type="button"
            className="rc-postbox-handle rc-postbox-toggle"
            aria-label={labels.toggle(title)}
            aria-expanded={!collapsed}
            aria-controls={bodyId}
            onClick={onToggle}
          >
            <Chevron up={!collapsed} />
          </button>
        )}
      </div>
      <div ref={bodyRef} className="rc-postbox-body" id={bodyId} hidden={collapsed}>
        {children}
      </div>
    </section>
  );
}

export interface PostBoxLayout {
  order: readonly string[];
  collapsed: readonly string[];
  hidden: readonly string[];
}

export interface PostBoxLayoutState {
  layout: PostBoxLayout;
  /** The given boxes in the reader's order; boxes the stored order does not know come last. */
  ordered: (ids: readonly string[]) => string[];
  toggle: (id: string) => void;
  /** Moves a box by delta places among the given boxes. */
  move: (id: string, delta: number, ids: readonly string[]) => void;
  setHidden: (id: string, hidden: boolean) => void;
  isCollapsed: (id: string) => boolean;
  isHidden: (id: string) => boolean;
}

const emptyLayout: PostBoxLayout = { order: [], collapsed: [], hidden: [] };

function readLayout(storageKey: string | undefined, initial: PostBoxLayout): PostBoxLayout {
  if (!storageKey) return initial;
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "null");
    if (typeof stored !== "object" || stored === null) return initial;
    const list = (value: unknown, fallback: readonly string[]) =>
      Array.isArray(value) && value.every((item) => typeof item === "string") ? value : fallback;
    const record = stored as Record<string, unknown>;
    return {
      order: list(record.order, initial.order),
      collapsed: list(record.collapsed, initial.collapsed),
      hidden: list(record.hidden, initial.hidden),
    };
  } catch {
    return initial;
  }
}

export function usePostBoxLayout(options?: {
  /** Remembers the layout in localStorage under this key. */
  storageKey?: string | undefined;
  initial?: Partial<PostBoxLayout> | undefined;
}): PostBoxLayoutState {
  const storageKey = options?.storageKey;
  const read = () => readLayout(storageKey, { ...emptyLayout, ...options?.initial });
  const [held, setHeld] = useState(() => ({ storageKey, layout: read() }));
  // Another key, such as another content type's edit screen, has a layout of its own.
  if (held.storageKey !== storageKey) setHeld({ storageKey, layout: read() });
  const { layout } = held;
  const update = useCallback(
    (change: (previous: PostBoxLayout) => PostBoxLayout) =>
      setHeld((previous) => {
        const next = change(previous.layout);
        if (previous.storageKey) {
          try {
            window.localStorage.setItem(previous.storageKey, JSON.stringify(next));
          } catch {
            // The layout still applies to this page when the browser refuses storage.
          }
        }
        return { ...previous, layout: next };
      }),
    [],
  );
  const ordered = (ids: readonly string[]) => {
    const known = layout.order.filter((id) => ids.includes(id));
    return [...known, ...ids.filter((id) => !known.includes(id))];
  };
  const flip = (list: readonly string[], id: string, on: boolean) =>
    on ? (list.includes(id) ? list : [...list, id]) : list.filter((item) => item !== id);
  return {
    layout,
    ordered,
    toggle: (id) =>
      update((previous) => ({
        ...previous,
        collapsed: flip(previous.collapsed, id, !previous.collapsed.includes(id)),
      })),
    move: (id, delta, ids) =>
      update((previous) => {
        const known = previous.order.filter((item) => ids.includes(item));
        const order = [...known, ...ids.filter((item) => !known.includes(item))];
        const from = order.indexOf(id);
        const to = from + delta;
        if (from < 0 || to < 0 || to >= order.length) return previous;
        order.splice(from, 1);
        order.splice(to, 0, id);
        const others = previous.order.filter((item) => !ids.includes(item));
        return { ...previous, order: [...order, ...others] };
      }),
    setHidden: (id, hidden) =>
      update((previous) => ({ ...previous, hidden: flip(previous.hidden, id, hidden) })),
    isCollapsed: (id) => layout.collapsed.includes(id),
    isHidden: (id) => layout.hidden.includes(id),
  };
}

export interface PostBoxDefinition {
  id: string;
  title: string;
  render: () => ReactNode;
}

export interface PostBoxesProps {
  boxes: readonly PostBoxDefinition[];
  state: PostBoxLayoutState;
  labels?: Partial<PostBoxLabels> | undefined;
  /** Accessible name of the column, such as "Article settings". */
  label?: string | undefined;
  className?: string | undefined;
}

/** A column of postboxes in the reader's order. Hidden boxes keep their fields mounted. */
export function PostBoxes({ boxes, state, labels, label, className }: PostBoxesProps) {
  const ids = boxes.map((box) => box.id);
  const ordered = state.ordered(ids);
  const visible = ordered.filter((id) => !state.isHidden(id));
  return (
    <div
      className={cx("rc-postboxes", className)}
      role={label ? "region" : undefined}
      aria-label={label}
    >
      {ordered.map((id) => {
        const box = boxes.find((candidate) => candidate.id === id);
        if (!box) return null;
        const index = visible.indexOf(id);
        const hidden = index < 0;
        const collapsed = state.isCollapsed(id);
        return (
          <PostBox
            key={id}
            title={box.title}
            hidden={hidden}
            collapsed={collapsed}
            onToggle={() => state.toggle(id)}
            onReveal={() => {
              if (hidden) state.setHidden(id, false);
              if (collapsed) state.toggle(id);
            }}
            onMoveUp={index > 0 ? () => state.move(id, -1, visible) : undefined}
            onMoveDown={
              !hidden && index < visible.length - 1 ? () => state.move(id, 1, visible) : undefined
            }
            movable
            labels={labels}
          >
            {box.render()}
          </PostBox>
        );
      })}
    </div>
  );
}
