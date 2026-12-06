// An input with text before or after it, such as a currency or a unit.
import type { ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

export interface InputGroupProps {
  /** Shown before the control, joined to it. Say what it means in the field's label too. */
  prepend?: ReactNode;
  /** Shown after the control. */
  append?: ReactNode;
  /** One input or select. */
  children: ReactNode;
  className?: string | undefined;
}

export function InputGroup({ prepend, append, children, className }: InputGroupProps) {
  return (
    <div className={cx("rc-input-group", className)}>
      {prepend !== undefined && <span className="rc-input-affix">{prepend}</span>}
      {children}
      {append !== undefined && <span className="rc-input-affix">{append}</span>}
    </div>
  );
}
