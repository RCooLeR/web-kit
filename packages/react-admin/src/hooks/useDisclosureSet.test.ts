// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useDisclosureSet } from "./useDisclosureSet.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("useDisclosureSet", () => {
  it("opens and closes all, lets a new key follow, and remembers", () => {
    const { result, rerender, unmount } = renderHook(
      ({ keys }) => useDisclosureSet(keys, { storageKey: "test.rows" }),
      { initialProps: { keys: ["a", "b"] } },
    );
    expect(result.current.allClosed).toBe(true);
    act(() => result.current.toggle("a"));
    expect(result.current.isOpen("a")).toBe(true);
    expect(result.current.allOpen).toBe(false);
    act(() => result.current.openAll());
    rerender({ keys: ["a", "b", "c"] });
    expect(result.current.allOpen).toBe(true);
    act(() => result.current.setOpen("b", false));
    unmount();
    const again = renderHook(() => useDisclosureSet(["a", "b"], { storageKey: "test.rows" }));
    expect(again.result.current.isOpen("a")).toBe(true);
    expect(again.result.current.isOpen("b")).toBe(false);
  });
});
