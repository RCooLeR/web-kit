// A list the reader reorders: each row has a handle that drags it with a pointer or a finger and
// moves it with Alt+ArrowUp and Alt+ArrowDown. The app keeps the order; every move is read out.
// A list orders only its own rows, so lists nest.
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";

import { cx } from "@rcooler/react-ui";

export interface SortableMove {
  /** The moved item's key. */
  key: string;
  from: number;
  to: number;
}

export interface SortableRow {
  index: number;
  count: number;
  /** Whether this row is being dragged. */
  dragging: boolean;
  /** The drag handle, a button: place it in the row. */
  handle: ReactNode;
  /** Moves the row one place; undefined at that end or while the list is disabled. */
  moveUp?: (() => void) | undefined;
  moveDown?: (() => void) | undefined;
}

export interface SortableLabels {
  /** Accessible name of a row's handle: "Move Title". */
  handle: (name: string) => string;
  /** Read out after a move, with the position from 1. */
  moved: (name: string, position: number, count: number) => string;
}

export const defaultSortableLabels: SortableLabels = {
  handle: (name) => `Move ${name}`,
  moved: (name, position, count) => `${name} moved to position ${position} of ${count}`,
};

export interface SortableListProps<Item> {
  /** Accessible name of the list. */
  label: string;
  items: readonly Item[];
  itemKey: (item: Item) => string;
  /** The item's name as text, for its handle and the moves read out. */
  itemName: (item: Item, index: number) => string;
  /** The new order after a move; the app stores it. */
  onMove: (items: Item[], move: SortableMove) => void;
  renderItem: (item: Item, row: SortableRow) => ReactNode;
  disabled?: boolean | undefined;
  /** Shown while there are no items. */
  empty?: ReactNode;
  labels?: Partial<SortableLabels> | undefined;
  className?: string | undefined;
}

/** The items with the one at `from` moved to `to`. */
export function moveItem<Item>(items: readonly Item[], from: number, to: number): Item[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}

/** How far a pointer travels before a press on a handle becomes a drag. */
const DRAG_THRESHOLD_PX = 4;
/** How close to the window's edge a drag scrolls the page, and by how much per pointer move. */
const SCROLL_EDGE_PX = 48;
const SCROLL_STEP_PX = 12;

/** The gap a pointer points at: the index of the first item whose middle is below it. */
function gapAt(items: readonly Element[], clientY: number): number {
  const index = items.findIndex((item) => {
    const box = item.getBoundingClientRect();
    return clientY < box.top + box.height / 2;
  });
  return index < 0 ? items.length : index;
}

interface Press {
  pointer: number;
  startY: number;
  /** The gap the drag points at, once it moved far enough to be one. */
  gap: number | null;
}

function Grip() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      {[5, 12, 19].map((y) => (
        <g key={y}>
          <circle cx="9" cy={y} r="1.6" />
          <circle cx="15" cy={y} r="1.6" />
        </g>
      ))}
    </svg>
  );
}

interface HandleProps {
  /** Marks the handles of one list, apart from those of lists nested in its rows. */
  list: string;
  listRef: RefObject<HTMLOListElement | null>;
  label: string;
  disabled: boolean;
  /** One place up (-1) or down (1), from the keyboard. */
  onStep: (delta: -1 | 1) => void;
  /** The gap a drag points at now, or null when there is no drag any more. */
  onDrag: (gap: number | null) => void;
  /** A drag ended over this gap. */
  onDrop: (gap: number) => void;
}

function Handle({ list, listRef, label, disabled, onStep, onDrag, onDrop }: HandleProps) {
  const press = useRef<Press | null>(null);
  const end = () => {
    press.current = null;
    onDrag(null);
  };
  return (
    <button
      type="button"
      className="rc-sortable-handle"
      data-sortable-handle={list}
      aria-label={label}
      aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
      disabled={disabled}
      onKeyDown={(event) => {
        if (event.key === "Escape" && press.current !== null) {
          event.preventDefault();
          event.stopPropagation();
          end();
          return;
        }
        if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
        event.preventDefault();
        event.stopPropagation();
        onStep(event.key === "ArrowUp" ? -1 : 1);
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        // No text selection while dragging; the focus the default action would give is set here.
        event.preventDefault();
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        press.current = { pointer: event.pointerId, startY: event.clientY, gap: null };
      }}
      onPointerMove={(event) => {
        const held = press.current;
        if (!held || held.pointer !== event.pointerId || !listRef.current) return;
        if (held.gap === null && Math.abs(event.clientY - held.startY) < DRAG_THRESHOLD_PX) return;
        if (event.clientY < SCROLL_EDGE_PX) window.scrollBy(0, -SCROLL_STEP_PX);
        else if (event.clientY > window.innerHeight - SCROLL_EDGE_PX) {
          window.scrollBy(0, SCROLL_STEP_PX);
        }
        held.gap = gapAt(Array.from(listRef.current.children), event.clientY);
        onDrag(held.gap);
      }}
      onPointerUp={(event) => {
        const held = press.current;
        if (!held || held.pointer !== event.pointerId) return;
        end();
        if (held.gap !== null) onDrop(held.gap);
      }}
      onPointerCancel={end}
    >
      <Grip />
    </button>
  );
}

export function SortableList<Item>({
  label,
  items,
  itemKey,
  itemName,
  onMove,
  renderItem,
  disabled,
  empty,
  labels: given,
  className,
}: SortableListProps<Item>) {
  const labels = { ...defaultSortableLabels, ...given };
  const id = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const refocused = useRef<object | null>(null);
  const [moved, setMoved] = useState<{ key: string; to: number } | null>(null);
  const [drag, setDrag] = useState<{ key: string; from: number; gap: number } | null>(null);
  const [message, setMessage] = useState("");

  // Moving a row can move its focused handle in the document, which drops the focus. Once the
  // items show the move, the handle takes it back.
  useEffect(() => {
    if (!moved || refocused.current === moved) return;
    const item = items[moved.to];
    if (item === undefined || itemKey(item) !== moved.key) return;
    refocused.current = moved;
    if (document.activeElement !== document.body) return;
    const row = listRef.current?.children[moved.to];
    row?.querySelector<HTMLButtonElement>(`[data-sortable-handle="${id}"]`)?.focus();
  });

  const move = (from: number, to: number) => {
    const item = items[from];
    if (disabled || item === undefined || to === from || to < 0 || to >= items.length) return;
    const key = itemKey(item);
    setMoved({ key, to });
    onMove(moveItem(items, from, to), { key, from, to });
    setMessage(labels.moved(itemName(item, from), to + 1, items.length));
  };

  // A gap beside the dragged row would leave it where it is, so no line is drawn there.
  const gap = drag && drag.gap !== drag.from && drag.gap !== drag.from + 1 ? drag.gap : null;

  return (
    <div className={cx("rc-sortable", className)}>
      {items.length === 0 && empty}
      <ol ref={listRef} className="rc-sortable-list" aria-label={label}>
        {items.map((item, index) => {
          const key = itemKey(item);
          const dragging = drag?.key === key;
          const handle = (
            <Handle
              list={id}
              listRef={listRef}
              label={labels.handle(itemName(item, index))}
              disabled={disabled === true || items.length < 2}
              onStep={(delta) => move(index, index + delta)}
              onDrag={(at) => setDrag(at === null ? null : { key, from: index, gap: at })}
              onDrop={(at) => move(index, at > index ? at - 1 : at)}
            />
          );
          return (
            <li
              key={key}
              className={cx(
                "rc-sortable-item",
                dragging && "is-dragging",
                gap === index && "is-drop-before",
                gap === items.length && index === items.length - 1 && "is-drop-after",
              )}
            >
              {renderItem(item, {
                index,
                count: items.length,
                dragging,
                handle,
                moveUp: !disabled && index > 0 ? () => move(index, index - 1) : undefined,
                moveDown:
                  !disabled && index < items.length - 1 ? () => move(index, index + 1) : undefined,
              })}
            </li>
          );
        })}
      </ol>
      <p className="rc-visually-hidden" role="status">
        {message}
      </p>
    </div>
  );
}
