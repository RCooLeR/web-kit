// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Popover } from "./Popover.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

  it("caps a tall panel to the room beside the anchor and repositions it on scroll", () => {
    vi.stubGlobal("innerHeight", 640);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(500);
    render(<Adder />);
    const anchor = screen.getByRole("button", { name: "Add module" });
    const rect = vi
      .spyOn(anchor, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(0, 310, 40, 40));
    fireEvent.click(anchor);
    const panel = screen.getByRole("dialog");
    expect(panel.style.getPropertyValue("--_popover-room")).toBe("298px");
    expect(panel.style.top).toBe("8px");

    rect.mockReturnValue(new DOMRect(0, 250, 40, 40));
    fireEvent.scroll(window);
    expect(panel.style.getPropertyValue("--_popover-room")).toBe("338px");
    expect(panel.style.top).toBe("294px");
  });
});
