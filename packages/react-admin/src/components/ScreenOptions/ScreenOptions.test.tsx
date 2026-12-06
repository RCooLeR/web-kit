// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ScreenOptions } from "./ScreenOptions.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("ScreenOptions", () => {
  it("opens its panel, toggles columns at once and applies the item count", () => {
    const toggle = vi.fn();
    const apply = vi.fn();
    render(
      <ScreenOptions
        label="Screen options"
        columns={{
          legend: "Columns",
          items: [{ key: "author", label: "Author", checked: true }],
          onToggle: toggle,
        }}
        perPage={{
          legend: "Pagination",
          label: "Number of items per page",
          value: 20,
          max: 100,
          onApply: apply,
        }}
      />,
    );
    const button = screen.getByRole("button", { name: "Screen options" });
    const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
    expect(panel?.hidden).toBe(true);
    fireEvent.click(button);
    expect(panel?.hidden).toBe(false);
    fireEvent.click(screen.getByRole("checkbox", { name: "Author" }));
    expect(toggle).toHaveBeenCalledWith("author", false);
    fireEvent.change(screen.getByRole("spinbutton", { name: "Number of items per page" }), {
      target: { value: "50" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(apply).toHaveBeenCalledWith(50);
  });
});
