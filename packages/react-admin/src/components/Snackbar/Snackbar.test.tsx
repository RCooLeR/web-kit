// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Snackbar, type SnackbarNotice } from "./Snackbar.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("Snackbar", () => {
  it("offers its action, and leaves on its own unless it is pointed at", () => {
    vi.useFakeTimers();
    const onUndo = vi.fn();
    function Removed() {
      const [notice, setNotice] = useState<SnackbarNotice | null>({
        id: 1,
        message: "Module removed",
        action: { label: "Undo", onSelect: onUndo },
      });
      return (
        <>
          <button
            type="button"
            onClick={() => setNotice({ id: 2, message: "Module removed again" })}
          >
            again
          </button>
          <Snackbar notice={notice} onDismiss={() => setNotice(null)} duration={1000} />
        </>
      );
    }
    render(<Removed />);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(screen.getByRole("status").textContent).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "again" }));
    const message = screen.getByText("Module removed again");
    fireEvent.pointerEnter(message.parentElement as HTMLElement);
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByText("Module removed again")).toBeTruthy();
    fireEvent.pointerLeave(message.parentElement as HTMLElement);
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.queryByText("Module removed again")).toBeNull();
  });
});
