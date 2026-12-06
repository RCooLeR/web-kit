// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Popover } from "./Popover.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("Popover", () => {
  function Adder({ onPick }: { onPick?: () => void }) {
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLButtonElement>(null);
    return (
      <>
        <button ref={anchor} type="button" onClick={() => setOpen(true)}>
          Add module
        </button>
        <input aria-label="Elsewhere" />
        <Popover open={open} onClose={() => setOpen(false)} anchorRef={anchor} label="Modules">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onPick?.();
            }}
          >
            Hero
          </button>
        </Popover>
      </>
    );
  }

  it("takes focus, gives it back on Escape and closes on a press elsewhere", async () => {
    vi.useFakeTimers();
    render(<Adder />);
    const anchor = screen.getByRole("button", { name: "Add module" });
    anchor.focus();
    fireEvent.click(anchor);
    await act(() => vi.runAllTimersAsync());
    expect(screen.getByRole("dialog", { name: "Modules" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Hero" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(anchor);

    fireEvent.click(anchor);
    fireEvent.pointerDown(anchor);
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.pointerDown(screen.getByLabelText("Elsewhere"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("leaves focus where the app put it while closing", async () => {
    vi.useFakeTimers();
    render(<Adder onPick={() => screen.getByLabelText("Elsewhere").focus()} />);
    fireEvent.click(screen.getByRole("button", { name: "Add module" }));
    await act(() => vi.runAllTimersAsync());
    fireEvent.click(screen.getByRole("button", { name: "Hero" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Elsewhere"));
  });
});
