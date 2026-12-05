// Tells an optional slot that draws something from one that does not.
import type { ReactNode } from "react";

/** Whether a node draws anything: `{problem && "…"}` hands a slot false, which means "none". */
export function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && typeof node !== "boolean" && node !== "";
}
