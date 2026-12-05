// One choice out of a few as a row of joined buttons. It is a group of real radio buttons, so Tab,
// the arrow keys and form submission work as they do for any radios.
import { useId, type ReactNode } from "react";

import { cx } from "@rcooler/react-ui";

export interface SegmentedOption<Value extends string> {
  value: Value;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean | undefined;
  /** The option's name when its label is only a drawing. */
  ariaLabel?: string | undefined;
}

export interface SegmentedControlProps<Value extends string> {
  /** Accessible name of the choice. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  /** The chosen option; undefined while nothing is chosen. */
  value: Value | undefined;
  onChange: (value: Value) => void;
  disabled?: boolean | undefined;
  size?: "small" | undefined;
  /** The form field's name; one is made up when omitted. */
  name?: string | undefined;
  id?: string | undefined;
  "aria-describedby"?: string | undefined;
  "aria-invalid"?: true | undefined;
  className?: string | undefined;
}

export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
  size,
  name,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  className,
}: SegmentedControlProps<Value>) {
  const generated = useId();
  return (
    <div
      id={id}
      className={cx("rc-segmented", size === "small" && "is-small", className)}
      role="radiogroup"
      aria-label={label}
      aria-describedby={describedBy}
      aria-invalid={invalid}
    >
      {options.map((option) => (
        <label key={option.value} className="rc-segment">
          <input
            type="radio"
            name={name ?? generated}
            value={option.value}
            checked={option.value === value}
            disabled={disabled === true || option.disabled === true}
            aria-label={option.ariaLabel}
            onChange={() => onChange(option.value)}
          />
          <span className="rc-segment-face">
            {option.icon !== undefined && (
              <span className="rc-segment-icon" aria-hidden="true">
                {option.icon}
              </span>
            )}
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
