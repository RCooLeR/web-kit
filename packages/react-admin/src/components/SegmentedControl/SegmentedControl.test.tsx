// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SegmentedControl } from "./SegmentedControl.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("SegmentedControl", () => {
  it("is a group of radios that reports the chosen value", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Spacing"
        value="two"
        onChange={onChange}
        options={[
          { value: "one", label: "One" },
          { value: "two", label: "Two" },
          { value: "three", label: "Three", disabled: true },
        ]}
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "Spacing" })).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Two" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Three" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "One" }));
    expect(onChange).toHaveBeenCalledWith("one");
  });
});
