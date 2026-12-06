// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Notice } from "./Notice.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("Notice", () => {
  it("reads errors out at once and success when idle, and dismisses", () => {
    const dismiss = vi.fn();
    render(
      <>
        <Notice tone="error">Could not load.</Notice>
        <Notice tone="success" onDismiss={dismiss} dismissLabel="Close notice">
          Saved.
        </Notice>
      </>,
    );
    expect(screen.getByRole("alert").textContent).toContain("Could not load.");
    expect(screen.getByRole("status").textContent).toContain("Saved.");
    fireEvent.click(screen.getByRole("button", { name: "Close notice" }));
    expect(dismiss).toHaveBeenCalledOnce();
  });
});
