// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FormTable, FormTableRow } from "../FormTable/index.js";
import { Switch } from "./Switch.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("Switch", () => {
  it("reads as a switch named by its row, with the state's caption left out of the name", () => {
    function Row() {
      const [on, setOn] = useState(false);
      return (
        <FormTable>
          <FormTableRow label="Required">
            {(control) => (
              <Switch {...control} checked={on} onChange={setOn} onText="Yes" offText="No" />
            )}
          </FormTableRow>
        </FormTable>
      );
    }
    render(<Row />);
    const control = screen.getByRole<HTMLInputElement>("switch", { name: "Required" });
    expect(screen.getByText("No").getAttribute("aria-hidden")).toBe("true");
    fireEvent.click(control);
    expect(control.checked).toBe(true);
    expect(screen.getByText("Yes")).toBeTruthy();
  });
});
