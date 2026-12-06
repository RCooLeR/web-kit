// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BulkActions } from "./BulkActions.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("BulkActions", () => {
  it("resets the choice after applying and says how many rows are selected", () => {
    const apply = vi.fn();
    render(
      <BulkActions
        actions={[{ value: "restore", label: "Restore" }]}
        selectedCount={2}
        onApply={apply}
        selectedLabel={(count) => `${count} selected`}
      />,
    );
    const choose = screen.getByRole<HTMLSelectElement>("combobox", { name: "Bulk actions" });
    fireEvent.change(choose, { target: { value: "restore" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(apply).toHaveBeenCalledWith("restore");
    expect(choose.value).toBe("");
    expect(screen.getByRole("status").textContent).toBe("2 selected");
  });
});
