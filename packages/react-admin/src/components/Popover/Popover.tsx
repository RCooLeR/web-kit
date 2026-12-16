// A panel anchored to a control, such as a picker under its "Add" button. Focus moves into it and
// stays while Tab moves; Escape or a press outside closes it. It is drawn in the browser's top
// layer where it can be, so no overflow or stacking of its surroundings cuts it off.
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";

import { cx, useFocusTrap } from "@rcooler/react-ui";

export interface PopoverProps {
  /** Whether the panel is shown. A closed popover renders nothing. */
  open: boolean;
  /** Called on Escape and on a press outside the panel and its anchor. */
  onClose: () => void;
  /** The control the panel belongs to; it is placed beside it. */
  anchorRef: RefObject<HTMLElement | null>;
  /** Accessible name of the panel. */
  label: string;
  /** Which edge of the anchor the panel lines up with; the start edge when omitted. */
  placement?: "bottom-start" | "bottom-end" | undefined;
  children: ReactNode;
  id?: string | undefined;
  className?: string | undefined;
}

/** Space kept between the panel and the window's edges, and between it and its anchor. */
const EDGE_PX = 8;
const GAP_PX = 4;

/** Places the panel beside its anchor and fits its scrollable area into the available space. */
function place(panel: HTMLElement, anchor: HTMLElement, end: boolean): void {
  const at = anchor.getBoundingClientRect();
  panel.style.removeProperty("--_popover-room");
  const width = panel.offsetWidth;
  const height = panel.offsetHeight;
  const belowTop = at.bottom + GAP_PX;
  const below = window.innerHeight - EDGE_PX - belowTop;
  const above = at.top - GAP_PX - EDGE_PX;
  const flip = height > below && above > below;
  const available = flip ? above : below;
  const viewportRoom = Math.max(0, window.innerHeight - 2 * EDGE_PX);
  const room = available > 0 ? Math.min(available, viewportRoom) : viewportRoom;
  const shownHeight = Math.min(height, room);
  const top = flip ? at.top - GAP_PX - shownHeight : belowTop;
  const left = end ? at.right - width : at.left;
  panel.style.setProperty("--_popover-room", `${room}px`);
  panel.style.top = `${Math.max(Math.min(top, window.innerHeight - EDGE_PX - shownHeight), EDGE_PX)}px`;
  panel.style.left = `${Math.max(Math.min(left, window.innerWidth - width - EDGE_PX), EDGE_PX)}px`;
}

export function Popover({
  open,
  onClose,
  anchorRef,
  label,
  placement,
  children,
  id,
  className,
}: PopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);
  const end = placement === "bottom-end";

  // Shown and placed before the focus trap looks for something to focus.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return undefined;
    // Set here, not in the markup: where there is no top layer, the attribute alone would hide it.
    if (typeof panel.showPopover === "function") {
      // A child's autoFocus came first, and turning into a popover hides the panel for a moment.
      const focused = document.activeElement;
      panel.setAttribute("popover", "manual");
      if (!panel.matches(":popover-open")) panel.showPopover();
      if (focused instanceof HTMLElement && panel.contains(focused)) focused.focus();
    }
    const follow = () => {
      if (anchorRef.current) place(panel, anchorRef.current, end);
    };
    follow();
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    // The panel's own size changes too, as a search narrows its content.
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(follow) : null;
    observer?.observe(panel);
    return () => {
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
      observer?.disconnect();
    };
  }, [open, anchorRef, end]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, anchorRef]);

  useFocusTrap(open, panelRef, onClose);

  if (!open) return null;
  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className={cx("rc-popover", className)}
    >
      {children}
    </div>
  );
}
