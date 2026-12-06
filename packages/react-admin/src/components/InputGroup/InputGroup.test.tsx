// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InputGroup } from "./InputGroup.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("InputGroup", () => {
  it("draws text before and after its control", () => {
    render(
      <InputGroup prepend="$" append="USD">
        <input aria-label="Price" />
      </InputGroup>,
    );
    expect(screen.getByLabelText("Price").parentElement?.textContent).toBe("$USD");
  });
});
