// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useListSelection } from "./useListSelection.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("useListSelection", () => {
  it("drops keys that leave the list", () => {
    const { result, rerender } = renderHook(({ keys }) => useListSelection(keys), {
      initialProps: { keys: ["a", "b"] },
    });
    act(() => result.current.onChange(new Set(["a", "b"])));
    rerender({ keys: ["b", "c"] });
    expect([...result.current.selected]).toEqual(["b"]);
    rerender({ keys: ["a", "b"] });
    expect([...result.current.selected]).toEqual(["b"]);
    act(() => result.current.clear());
    expect(result.current.selected.size).toBe(0);
  });
});
