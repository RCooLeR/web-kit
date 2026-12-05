// What counts as a press on the dimmed layer behind a dialog.
import type { MouseEvent } from "react";

/**
 * Whether a mousedown on a backdrop element should close its dialog: only a primary press on the
 * backdrop itself. A drag that ends outside the panel is not one, and neither is a press on the
 * scrollbar the backdrop grows beside a tall dialog.
 */
export function pressedBackdrop(event: MouseEvent<HTMLElement>): boolean {
  const backdrop = event.currentTarget;
  if (event.target !== backdrop || event.button !== 0) return false;
  const { offsetX } = event.nativeEvent;
  return backdrop.clientWidth === 0 || (offsetX >= 0 && offsetX < backdrop.clientWidth);
}
