// Rows the reader adds, orders, copies and removes: a repeated group of fields, or a list of page
// modules. As blocks each row opens and closes under a header with "expand all"; inline, each row
// is one line. The app keeps the rows and draws their fields. A repeater holds only its own state,
// so repeaters nest.
import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cx, focusableChildren } from "@rcooler/react-ui";

import { CollapsibleRow } from "../CollapsibleRow/index.js";
import { defaultSortableLabels, SortableList, type SortableLabels } from "../SortableList/index.js";
import { useDisclosureSet, type DisclosureSet } from "../../hooks/index.js";

export interface RepeaterLabels extends SortableLabels {
  /** The add button under the rows, such as "Add row". */
  add: string;
  /** Accessible name of an add button between rows, with the new row's position from 1. */
  insert: (position: number) => string;
  duplicate: (name: string) => string;
  remove: (name: string) => string;
  expandAll: string;
  collapseAll: string;
  /** Read out for a row that holds a problem. */
  invalid: string;
}

export const defaultRepeaterLabels: RepeaterLabels = {
  ...defaultSortableLabels,
  add: "Add row",
  insert: (position) => `Add a row at position ${position}`,
  duplicate: (name) => `Duplicate ${name}`,
  remove: (name) => `Remove ${name}`,
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  invalid: "has errors",
};

export interface RepeaterRow<Row> {
  index: number;
  count: number;
  /** Replaces this row. */
  update: (row: Row) => void;
}

export interface RepeaterProps<Row> {
  /** Accessible name of the rows. */
  label: string;
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  /** The row's name as text, for its title and its controls: "Hero 1". */
  rowName: (row: Row, index: number) => string;
  /** The new rows after any change; the app stores them. */
  onChange: (rows: Row[]) => void;
  /** The row's fields. */
  renderRow: (row: Row, context: RepeaterRow<Row>) => ReactNode;
  /** A new empty row; shows the add button. */
  createRow?: (() => Row) | undefined;
  /** A copy of a row under a new key; shows the duplicate button. */
  duplicateRow?: ((row: Row) => Row) | undefined;
  /**
   * Draws the app's own add control instead of the add button, such as a button that opens a
   * picker of row kinds; `insert` puts the new row at `position`.
   */
  renderAdd?: ((insert: (row: Row) => void, position: number) => ReactNode) | undefined;
  /** Also offers to add between the rows. */
  insertBetween?: boolean | undefined;
  /** "block" rows open and close; "inline" rows are one line each. Blocks when omitted. */
  layout?: "block" | "inline" | undefined;
  /** Column titles above inline rows. */
  header?: ReactNode;
  /** A block's title; its name when omitted. */
  rowTitle?: ((row: Row, index: number) => ReactNode) | undefined;
  /** What a closed block holds. */
  rowSummary?: ((row: Row) => ReactNode) | undefined;
  /** Beside a block's title, such as its kind. */
  rowMeta?: ((row: Row) => ReactNode) | undefined;
  rowInvalid?: ((row: Row) => boolean) | undefined;
  /**
   * Why a row may not be removed, such as "Your role cannot remove this row"; undefined for a row
   * that may. Its remove button does nothing, looks disabled, can still be reached and says why.
   */
  removeBlockedReason?: ((row: Row, index: number) => string | undefined) | undefined;
  /** Makes each block a group named by its rowName; inline rows are groups already. */
  groupRows?: boolean | undefined;
  /** Removing stops at this many rows. */
  min?: number | undefined;
  /** Adding stops at this many rows. */
  max?: number | undefined;
  /** Which blocks are open, from useDisclosureSet; every block starts open when omitted. */
  disclosure?: DisclosureSet | undefined;
  /** Called after a row was removed, to offer taking it back. */
  onRemove?: ((row: Row, index: number) => void) | undefined;
  disabled?: boolean | undefined;
  /** Shown while there are no rows. */
  empty?: ReactNode;
  /** A problem with the rows as a whole. */
  error?: ReactNode;
  labels?: Partial<RepeaterLabels> | undefined;
  className?: string | undefined;
}

/** Where focus goes once the rows reflect a change: `key` appearing, or `gone` having left. */
interface Wanted {
  key: string | null;
  gone?: string;
}

interface RowEdits<Row> {
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  disabled: boolean | undefined;
  max: number;
  setOpen: DisclosureSet["setOpen"];
  change: (rows: Row[]) => void;
}

function RepeaterAdd<Row>({
  render,
  insert,
  position,
}: {
  render: NonNullable<RepeaterProps<Row>["renderAdd"]>;
  insert: (row: Row) => void;
  position: number;
}) {
  return render(insert, position);
}

function ToolIcon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const COPY_PATH = "M9 9h11v11H9zM5 15H4V4h11v1";
const REMOVE_PATH = "M6 6l12 12M18 6L6 18";
const ADD_PATH = "M12 5v14M5 12h14";

export function Repeater<Row>(props: RepeaterProps<Row>) {
  const {
    label,
    rows,
    rowKey,
    rowName,
    onChange,
    renderRow,
    createRow,
    duplicateRow,
    renderAdd,
    insertBetween,
    layout = "block",
    header,
    rowTitle,
    rowSummary,
    rowMeta,
    rowInvalid,
    removeBlockedReason,
    groupRows,
    min = 0,
    max = Number.POSITIVE_INFINITY,
    onRemove,
    disabled,
    empty,
    error,
    className,
  } = props;
  const labels = { ...defaultRepeaterLabels, ...props.labels };
  const keys = rows.map(rowKey);
  const own = useDisclosureSet(keys, { defaultOpen: true });
  const disclosure = props.disclosure ?? own;
  const container = useRef<HTMLDivElement>(null);
  const handled = useRef<Wanted | null>(null);
  const id = useId();
  const [wanted, setWanted] = useState<Wanted | null>(null);
  const edits = useRef<RowEdits<Row> | null>(null);
  const full = rows.length >= max;
  const hasError = error !== undefined && error !== null && error !== false && error !== "";

  useLayoutEffect(() => {
    const current: RowEdits<Row> = {
      rows,
      rowKey,
      disabled,
      max,
      setOpen: disclosure.setOpen,
      change(next) {
        // Changes made together build on one another. The parent's next render owns the result.
        current.rows = next;
        queueMicrotask(() => {
          if (current.rows === next) current.rows = rows;
        });
        onChange(next);
      },
    };
    edits.current = current;
    return () => {
      edits.current = null;
    };
  });

  // A new row takes focus in its first field; after a removal its neighbour's header does.
  useEffect(() => {
    if (!wanted || handled.current === wanted) return;
    if (wanted.gone !== undefined && keys.includes(wanted.gone)) return;
    const part = (name: string, value: string) =>
      container.current?.querySelector<HTMLElement>(`[${name}="${value}"]`);
    const at = wanted.key === null ? -1 : keys.indexOf(wanted.key);
    if (wanted.key !== null && at < 0) return;
    const target =
      wanted.key === null ? part("data-repeater-add", id) : part("data-repeater-row", `${id}${at}`);
    if (!target) return;
    handled.current = wanted;
    const fields =
      wanted.gone === undefined
        ? target.querySelector<HTMLElement>("[data-repeater-fields]")
        : null;
    const field = fields ? focusableChildren(fields)[0] : undefined;
    (field ?? focusableChildren(target)[0])?.focus();
  });

  const insert = (row: Row, anchor: string | null, after = false) => {
    const current = edits.current;
    if (!current || current.disabled || current.rows.length >= current.max) return;
    const at =
      anchor === null
        ? current.rows.length
        : current.rows.findIndex((candidate) => current.rowKey(candidate) === anchor);
    if (at < 0) return;
    const position = after ? at + 1 : at;
    const key = current.rowKey(row);
    setWanted({ key });
    current.setOpen(key, true);
    current.change([...current.rows.slice(0, position), row, ...current.rows.slice(position)]);
  };
  const update = (key: string, row: Row) => {
    const current = edits.current;
    if (!current || current.disabled) return;
    const at = current.rows.findIndex((candidate) => current.rowKey(candidate) === key);
    if (at < 0) return;
    const next = [...current.rows];
    next[at] = row;
    current.change(next);
  };
  const remove = (index: number) => {
    const row = rows[index];
    if (disabled || row === undefined || rows.length <= min) return;
    if (removeBlockedReason?.(row, index) !== undefined) return;
    const neighbour = keys[index + 1] ?? keys[index - 1] ?? null;
    setWanted({ key: neighbour, gone: rowKey(row) });
    onChange(rows.filter((_, at) => at !== index));
    onRemove?.(row, index);
  };

  const addControl = (position: number, between: boolean) => {
    const anchor = between ? (keys[position] ?? null) : null;
    if (renderAdd) {
      return (
        <RepeaterAdd render={renderAdd} insert={(row) => insert(row, anchor)} position={position} />
      );
    }
    if (!createRow) return null;
    return between ? (
      <button
        type="button"
        className="rc-repeater-insert-button"
        aria-label={labels.insert(position + 1)}
        disabled={disabled || full}
        onClick={() => insert(createRow(), anchor)}
      >
        <ToolIcon path={ADD_PATH} />
      </button>
    ) : (
      <button
        type="button"
        className="rc-button"
        disabled={disabled || full}
        onClick={() => insert(createRow(), anchor)}
      >
        {labels.add}
      </button>
    );
  };

  const tools = (row: Row, index: number) => {
    const name = rowName(row, index);
    const locked = disabled || rows.length <= min;
    const blocked = locked ? undefined : removeBlockedReason?.(row, index);
    return (
      <>
        {duplicateRow && (
          <button
            type="button"
            className="rc-icon-button"
            aria-label={labels.duplicate(name)}
            title={labels.duplicate(name)}
            disabled={disabled || full}
            onClick={() => insert(duplicateRow(row), rowKey(row), true)}
          >
            <ToolIcon path={COPY_PATH} />
          </button>
        )}
        <button
          type="button"
          className="rc-icon-button"
          aria-label={labels.remove(name)}
          // A title that differs from the name is read as the button's description.
          title={blocked ?? labels.remove(name)}
          disabled={locked}
          aria-disabled={blocked === undefined ? undefined : true}
          onClick={() => remove(index)}
        >
          <ToolIcon path={REMOVE_PATH} />
        </button>
      </>
    );
  };

  return (
    <div
      ref={container}
      className={cx("rc-repeater", `is-${layout}`, hasError && "is-invalid", className)}
    >
      {layout === "block" && rows.length > 1 && (
        <div className="rc-repeater-bar">
          <button
            type="button"
            className="rc-link-button"
            disabled={disclosure.allOpen}
            onClick={disclosure.openAll}
          >
            {labels.expandAll}
          </button>
          <button
            type="button"
            className="rc-link-button"
            disabled={disclosure.allClosed}
            onClick={disclosure.closeAll}
          >
            {labels.collapseAll}
          </button>
        </div>
      )}
      {layout === "inline" && header !== undefined && rows.length > 0 && (
        <div className="rc-repeater-head">
          <span className="rc-repeater-head-handle" />
          <span className="rc-repeater-number" />
          <div className="rc-repeater-fields">{header}</div>
          <div className="rc-repeater-tools" aria-hidden="true">
            {duplicateRow && <span className="rc-icon-button" />}
            <span className="rc-icon-button" />
          </div>
        </div>
      )}
      <SortableList
        label={label}
        items={rows}
        itemKey={rowKey}
        itemName={rowName}
        onMove={onChange}
        disabled={disabled}
        empty={empty}
        labels={labels}
        renderItem={(row, sortable) => {
          const key = rowKey(row);
          const { index } = sortable;
          const fields = renderRow(row, {
            index,
            count: rows.length,
            update: (next) => update(key, next),
          });
          return (
            <Fragment>
              {insertBetween && <div className="rc-repeater-insert">{addControl(index, true)}</div>}
              <div data-repeater-row={`${id}${index}`}>
                {layout === "block" ? (
                  <CollapsibleRow
                    handle={sortable.handle}
                    marker={index + 1}
                    title={rowTitle ? rowTitle(row, index) : rowName(row, index)}
                    summary={rowSummary?.(row)}
                    meta={rowMeta?.(row)}
                    invalid={rowInvalid?.(row)}
                    invalidLabel={labels.invalid}
                    actions={tools(row, index)}
                    group={groupRows ? rowName(row, index) : undefined}
                    open={disclosure.isOpen(key)}
                    onToggle={() => disclosure.toggle(key)}
                    onReveal={() => disclosure.setOpen(key, true)}
                  >
                    <div data-repeater-fields="">{fields}</div>
                  </CollapsibleRow>
                ) : (
                  <div
                    className={cx("rc-repeater-line", rowInvalid?.(row) && "is-invalid")}
                    role="group"
                    aria-label={rowName(row, index)}
                  >
                    {sortable.handle}
                    <span className="rc-repeater-number" aria-hidden="true">
                      {index + 1}
                    </span>
                    <div className="rc-repeater-fields" data-repeater-fields="">
                      {fields}
                    </div>
                    <div className="rc-repeater-tools">{tools(row, index)}</div>
                  </div>
                )}
              </div>
            </Fragment>
          );
        }}
      />
      {(renderAdd !== undefined || createRow !== undefined) && (
        <div className="rc-repeater-add" data-repeater-add={id}>
          {addControl(rows.length, false)}
        </div>
      )}
      {hasError && (
        <div className="rc-form-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
