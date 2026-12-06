// An on/off switch: a checkbox that assistive technology reads as a switch, with an optional label
// beside it and a caption for each state ("Yes", "No"). In a FormTableRow spread the row's control
// onto it, and the row's label names it.
import type { ChangeEvent, ComponentPropsWithRef, ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "checked" | "defaultChecked" | "onChange" | "children" | "className" | "role"
> {
  checked: boolean;
  onChange: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
  /** Text beside the switch that names it. Without one, name it with a label or aria-label. */
  label?: ReactNode;
  /** Shown beside the switch while it is on; the state itself is already read out. */
  onText?: ReactNode;
  /** Shown beside the switch while it is off. */
  offText?: ReactNode;
  className?: string | undefined;
}

export function Switch({
  checked,
  onChange,
  label,
  onText,
  offText,
  className,
  ...input
}: SwitchProps) {
  const caption = checked ? onText : offText;
  return (
    <label className={cx("rc-switch", input.disabled && "is-disabled", className)}>
      <input
        {...input}
        type="checkbox"
        role="switch"
        className="rc-switch-input"
        checked={checked}
        onChange={(event) => onChange(event.target.checked, event)}
      />
      <span className="rc-switch-track" aria-hidden="true" />
      {caption !== undefined && (
        <span className="rc-switch-state" aria-hidden="true">
          {caption}
        </span>
      )}
      {label !== undefined && <span className="rc-switch-label">{label}</span>}
    </label>
  );
}
