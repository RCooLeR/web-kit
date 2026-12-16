// Tabs that switch a panel in place, such as the sections of a field's settings: the ARIA tab
// pattern, where the arrow keys, Home and End move between tabs. For tabs that lead to other
// screens use NavTabs.
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

export interface TabPanelItem {
  key: string;
  label: ReactNode;
  content: ReactNode;
  /** Marks a tab whose panel holds a problem. */
  invalid?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface TabPanelsProps {
  /** Accessible name of the tab row. */
  label: string;
  tabs: readonly TabPanelItem[];
  /** The shown tab's key. Falls back to the first enabled tab when possible. */
  current: string;
  onSelect: (key: string) => void;
  /** Keeps the other panels' content mounted, hidden, so their inputs keep their state. */
  keepMounted?: boolean | undefined;
  /** Read out for an invalid tab, such as "has errors". */
  invalidLabel?: string | undefined;
  className?: string | undefined;
}

export function TabPanels({
  label,
  tabs,
  current,
  onSelect,
  keepMounted,
  invalidLabel,
  className,
}: TabPanelsProps) {
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = tabs.flatMap((tab, index) => (tab.disabled ? [] : [index]));
  const requested = tabs.findIndex((tab) => tab.key === current);
  const shown = enabled.includes(requested) ? requested : (enabled[0] ?? Math.max(requested, 0));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || enabled.length === 0) return;
    const focused = buttons.current.findIndex((button) => button === document.activeElement);
    const at = enabled.indexOf(focused >= 0 ? focused : shown);
    const to =
      event.key === "ArrowRight"
        ? enabled[(at + 1) % enabled.length]
        : event.key === "ArrowLeft"
          ? enabled[(at - 1 + enabled.length) % enabled.length]
          : event.key === "Home"
            ? enabled[0]
            : event.key === "End"
              ? enabled[enabled.length - 1]
              : undefined;
    const tab = to === undefined ? undefined : tabs[to];
    if (to === undefined || !tab) return;
    event.preventDefault();
    onSelect(tab.key);
    buttons.current[to]?.focus();
  };

  return (
    <div className={cx("rc-tabs", className)}>
      <div className="rc-tabs-list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((tab, index) => (
          <button
            key={tab.key}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === shown}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={index === shown && !tab.disabled ? 0 : -1}
            disabled={tab.disabled}
            className={cx("rc-tab", tab.invalid && "is-invalid")}
            onClick={() => onSelect(tab.key)}
          >
            {tab.label}
            {tab.invalid && invalidLabel !== undefined && (
              <span className="rc-visually-hidden">{invalidLabel}</span>
            )}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.key}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          className="rc-tabs-panel"
          hidden={index !== shown}
        >
          {(keepMounted || index === shown) && tab.content}
        </div>
      ))}
    </div>
  );
}
