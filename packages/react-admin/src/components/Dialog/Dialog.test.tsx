// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Dialog } from "./Dialog.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("Dialog", () => {
  it("names a dialog by its title and closes it from the backdrop", () => {
    const onClose = vi.fn();
    render(
      <Dialog open title="Select field type" onClose={onClose} footer={<button>Select</button>}>
        <p>types</p>
      </Dialog>,
    );
    expect(screen.getByRole("dialog", { name: "Select field type" })).toBeTruthy();
    fireEvent.mouseDown(screen.getByText("types"));
    expect(onClose).not.toHaveBeenCalled();
    const backdrop = document.querySelector(".rc-dialog-backdrop");
    if (!backdrop) throw new Error("no backdrop");
    fireEvent.mouseDown(backdrop);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
