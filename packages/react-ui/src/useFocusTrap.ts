// Keeps keyboard focus inside an open dialog and gives it back when the dialog closes.
import { useEffect, useEffectEvent, useState, type RefObject } from "react";

const focusableSelector = [
  "a[href]",
  "area[href]",
  "button",
  "textarea",
  "input:not([type='hidden'])",
  "select",
  "summary",
  "iframe",
  "audio[controls]",
  "video[controls]",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

/**
 * Open traps, with a nested panel above its ancestors even if it mounts in the same commit.
 * Only the topmost panel answers keys.
 */
const openTraps: { panel: HTMLElement }[] = [];

function topTrap() {
  return openTraps.findLast(({ panel }) => panel.isConnected);
}

/** Whether the browser draws the element: not under `hidden`, `display: none` and the like. */
function isRendered(element: HTMLElement): boolean {
  if (typeof element.checkVisibility === "function") {
    return element.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true });
  }
  return element.closest("[hidden]") === null;
}

/** The elements inside root that Tab can reach, in document order. */
export function focusableChildren(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(focusableSelector)).filter((element) => {
    // :disabled also covers the controls of a disabled fieldset.
    if (element.matches(":disabled") || element.getAttribute("aria-hidden") === "true")
      return false;
    if (Number(element.getAttribute("tabindex") ?? 0) < 0) return false;
    const inert = element.closest("[inert]");
    return (inert === null || !root.contains(inert)) && isRendered(element);
  });
}

/** Whether two elements are radios of one group, which Tab passes as a single stop. */
function sameRadioGroup(a: Element, b: Element): boolean {
  return (
    a instanceof HTMLInputElement &&
    b instanceof HTMLInputElement &&
    a.type === "radio" &&
    b.type === "radio" &&
    a.name !== "" &&
    a.name === b.name &&
    a.form === b.form
  );
}

/** Whether Tab, forward or back, has another stop to go to from `from` without leaving the list. */
function hasStopBeyond(stops: readonly HTMLElement[], from: Element, forward: boolean): boolean {
  const side = forward ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING;
  return stops.some(
    (stop) =>
      stop !== from &&
      !sameRadioGroup(stop, from) &&
      (from.compareDocumentPosition(stop) & side) !== 0,
  );
}

/** Focuses a stop; for a radio group that means its checked radio, as Tab would. */
function focusStop(stops: readonly HTMLElement[], stop: HTMLElement): void {
  const checked = stops.find(
    (other) => sameRadioGroup(other, stop) && (other as HTMLInputElement).checked,
  );
  (checked ?? stop).focus();
}

function focusedElement(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.activeElement instanceof HTMLElement ? document.activeElement : null;
}

function focusFirst(panel: HTMLElement) {
  const first = focusableChildren(panel)[0];
  (first ?? panel).focus();
}

/**
 * While `open`: moves focus into the panel, unless something inside took it already (autoFocus),
 * keeps Tab and Shift+Tab inside it, and calls `onClose` on Escape. A key that a widget inside
 * used itself (`preventDefault`) is left to it. When it closes, focus returns to the element that
 * had it before, unless it has already moved elsewhere outside the panel. With several dialogs
 * open, only the topmost one handles keys, and focus stays inside the next one when it closes.
 */
export function useFocusTrap(
  open: boolean,
  panelRef: RefObject<HTMLElement | null>,
  onClose: () => void,
): void {
  const close = useEffectEvent(onClose);
  // What had focus when the panel was asked to open, read while rendering: a child's autoFocus
  // moves focus into the panel before any effect runs.
  const [opening, setOpening] = useState(() => ({ open, from: open ? focusedElement() : null }));
  if (opening.open !== open) setOpening({ open, from: open ? focusedElement() : null });
  const openedFrom = useEffectEvent(() => opening.from);

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;
    const active = focusedElement();
    const previouslyFocused = active && panel.contains(active) ? openedFrom() : active;
    const trap = { panel };
    const inside = openTraps.findIndex((other) => panel.contains(other.panel));
    openTraps.splice(inside < 0 ? openTraps.length : inside, 0, trap);
    const focusTimer = window.setTimeout(() => {
      if (topTrap() === trap && !panel.contains(document.activeElement)) focusFirst(panel);
    }, 0);
    const onKeyDown = (event: KeyboardEvent) => {
      if (topTrap() !== trap) return;
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const stops = focusableChildren(panel);
      const forward = !event.shiftKey;
      const edge = forward ? stops[0] : stops[stops.length - 1];
      if (!edge) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const from = document.activeElement;
      if (from && panel.contains(from) && hasStopBeyond(stops, from, forward)) return;
      event.preventDefault();
      focusStop(stops, edge);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      openTraps.splice(openTraps.indexOf(trap), 1);
      // Focus goes back unless it moved on already: a press elsewhere closed a popover, or the app
      // focused what the dialog just made.
      const now = document.activeElement;
      const next = topTrap()?.panel;
      if (next) {
        if (next.contains(now)) return;
        if (next.contains(previouslyFocused)) previouslyFocused?.focus();
        else focusFirst(next);
      } else if (!now || now === document.body || panel.contains(now)) {
        previouslyFocused?.focus();
      }
    };
  }, [open, panelRef]);
}
