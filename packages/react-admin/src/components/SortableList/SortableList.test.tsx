// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SortableList, moveItem } from "./SortableList.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

interface Item {
  id: string;
  name: string;
}

const three: Item[] = [
  { id: "a", name: "Alpha" },
  { id: "b", name: "Beta" },
  { id: "c", name: "Gamma" },
];

describe("SortableList", () => {
  function Sorted({ items = three }: { items?: Item[] }) {
    const [order, setOrder] = useState(items);
    return (
      <SortableList
        label="Fields"
        items={order}
        itemKey={(item) => item.id}
        itemName={(item) => item.name}
        onMove={setOrder}
        renderItem={(item, row) => (
          <div>
            {row.handle}
            <span>{item.name}</span>
          </div>
        )}
      />
    );
  }
  const order = () => screen.getAllByRole("listitem").map((item) => item.textContent);

  it("moves a row with Alt and the arrows, says so and keeps the focus on its handle", () => {
    render(<Sorted />);
    const handle = screen.getByRole("button", { name: "Move Alpha" });
    handle.focus();
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(order()).toEqual(["Alpha", "Beta", "Gamma"]);
    fireEvent.keyDown(handle, { key: "ArrowDown", altKey: true });
    expect(order()).toEqual(["Beta", "Alpha", "Gamma"]);
    expect(screen.getByRole("status").textContent).toBe("Alpha moved to position 2 of 3");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Move Alpha" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Move Beta" }), {
      key: "ArrowUp",
      altKey: true,
    });
    expect(order()).toEqual(["Beta", "Alpha", "Gamma"]);
  });

  it("drags a row by its handle to the gap the pointer ends over", () => {
    render(<Sorted />);
    const handle = screen.getByRole("button", { name: "Move Alpha" });
    // jsdom lays nothing out: every row sits at 0, so a point below is the gap after the last.
    fireEvent.pointerDown(handle, { button: 0, pointerId: 1, clientY: 0 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 300 });
    expect(screen.getAllByRole("listitem")[2]?.className).toContain("is-drop-after");
    fireEvent.pointerUp(handle, { pointerId: 1, clientY: 300 });
    expect(order()).toEqual(["Beta", "Gamma", "Alpha"]);
  });

  it("has nothing to move in a list of one, and moves an item in a copy", () => {
    render(<Sorted items={[{ id: "a", name: "Alpha" }]} />);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Move Alpha" }).disabled).toBe(
      true,
    );
    const items = [1, 2, 3];
    expect(moveItem(items, 2, 0)).toEqual([3, 1, 2]);
    expect(items).toEqual([1, 2, 3]);
  });
});
