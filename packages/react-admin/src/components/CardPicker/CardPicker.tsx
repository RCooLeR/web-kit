// A grid of cards to pick from, each with an optional drawing: field types, page modules, layouts.
// A search and group filter narrow it. Tab reaches one card and the arrow keys move between them.
// It only picks: put it in a Popover to choose at once, or in a Dialog with its own button.
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

import { SegmentedControl } from "../SegmentedControl/index.js";

export interface PickerOption<Value extends string> {
  value: Value;
  /** The card's name, which the search matches. */
  label: string;
  description?: ReactNode;
  /** A drawing or picture of the choice; decoration, so the label must say what it is. */
  preview?: ReactNode;
  /** The key of the group the card belongs to. */
  group?: string | undefined;
  /** Beside the label, such as "New". */
  badge?: ReactNode;
  /** Further words the search matches. */
  keywords?: string | undefined;
  /** Cannot be picked now; it stays reachable, so its description can say why. */
  disabled?: boolean | undefined;
}

export interface PickerGroup {
  key: string;
  label: string;
}

export interface CardPickerProps<Value extends string> {
  /** Accessible name of the cards. */
  label: string;
  options: readonly PickerOption<Value>[];
  /** Called with the card that was clicked, or activated with Enter or Space. */
  onSelect: (value: Value) => void;
  /** The marked card, for a picker whose choice is confirmed elsewhere. */
  value?: Value | undefined;
  /** Group filters above the cards. */
  groups?: readonly PickerGroup[] | undefined;
  /** The filter that shows every group. */
  allLabel?: string | undefined;
  /** Accessible name of the group filter. */
  groupsLabel?: string | undefined;
  /** Shows a search field with this label. */
  searchLabel?: string | undefined;
  /** Focuses the search field, or the first card, when the picker appears. */
  autoFocus?: boolean | undefined;
  /** Shown when the search and the group leave no card. */
  empty?: ReactNode;
  /** One card per line instead of a grid. */
  layout?: "grid" | "list" | undefined;
  className?: string | undefined;
}

const fold = (text: string) => text.normalize("NFC").toLocaleLowerCase();

/** How many cards share the first line, which is how far ArrowUp and ArrowDown move. */
function columnsOf(cards: readonly HTMLElement[]): number {
  const first = cards[0]?.offsetTop;
  const next = cards.findIndex((card) => card.offsetTop !== first);
  return next < 0 ? 1 : next;
}

export function CardPicker<Value extends string>({
  label,
  options,
  onSelect,
  value,
  groups,
  allLabel = "All",
  groupsLabel = "Groups",
  searchLabel,
  autoFocus,
  empty = "No matches",
  layout = "grid",
  className,
}: CardPickerProps<Value>) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [active, setActive] = useState<Value | undefined>(undefined);
  const cards = useRef<HTMLDivElement>(null);
  const wanted = fold(query.trim());
  const shown = options.filter(
    (option) =>
      (group === "" || option.group === group) &&
      (wanted === "" || fold(`${option.label} ${option.keywords ?? ""}`).includes(wanted)),
  );
  // The card Tab reaches: the one last focused, else the marked one, else the first.
  const stop =
    [active, value].find((key) => shown.some((option) => option.value === key)) ?? shown[0]?.value;

  const buttons = () => Array.from(cards.current?.querySelectorAll("button") ?? []);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const all = buttons();
    const from = all.findIndex((button) => button === document.activeElement);
    if (from < 0) return;
    const columns = layout === "list" ? 1 : columnsOf(all);
    const to =
      event.key === "ArrowRight"
        ? from + 1
        : event.key === "ArrowLeft"
          ? from - 1
          : event.key === "ArrowDown"
            ? from + columns
            : event.key === "ArrowUp"
              ? from - columns
              : event.key === "Home"
                ? 0
                : event.key === "End"
                  ? all.length - 1
                  : undefined;
    if (to === undefined) return;
    event.preventDefault();
    all[to]?.focus();
  };

  return (
    <div className={cx("rc-picker", layout === "list" && "is-list", className)}>
      {searchLabel !== undefined && (
        <input
          type="search"
          className="rc-input rc-picker-search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={query}
          autoFocus={autoFocus}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            // Neither submits a form around the picker nor picks by surprise: both go to the cards.
            if (event.key !== "ArrowDown" && event.key !== "Enter") return;
            event.preventDefault();
            buttons()[0]?.focus();
          }}
        />
      )}
      {groups !== undefined && groups.length > 0 && (
        <SegmentedControl
          label={groupsLabel}
          size="small"
          value={group}
          onChange={setGroup}
          options={[
            { value: "", label: allLabel },
            ...groups.map((entry) => ({ value: entry.key, label: entry.label })),
          ]}
          className="rc-picker-groups"
        />
      )}
      <div
        ref={cards}
        className="rc-picker-cards"
        role="group"
        aria-label={label}
        onKeyDown={onKeyDown}
      >
        {shown.map((option, index) => (
          <button
            key={option.value}
            type="button"
            className="rc-picker-card"
            tabIndex={option.value === stop ? 0 : -1}
            autoFocus={autoFocus && searchLabel === undefined && index === 0}
            aria-pressed={value === undefined ? undefined : option.value === value}
            aria-disabled={option.disabled || undefined}
            onFocus={() => setActive(option.value)}
            onClick={() => {
              if (!option.disabled) onSelect(option.value);
            }}
          >
            {option.preview !== undefined && (
              <span className="rc-picker-preview" aria-hidden="true">
                {option.preview}
              </span>
            )}
            <span className="rc-picker-label">
              {option.label}
              {option.badge !== undefined && (
                <span className="rc-picker-badge">{option.badge}</span>
              )}
            </span>
            {option.description !== undefined && (
              <span className="rc-picker-description">{option.description}</span>
            )}
          </button>
        ))}
      </div>
      <p className="rc-picker-empty" role="status">
        {shown.length === 0 ? empty : null}
      </p>
    </div>
  );
}
