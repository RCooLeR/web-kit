// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useDisclosureSet } from "../../hooks/index.js";
import { Repeater } from "./Repeater.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("Repeater", () => {
  interface Card {
    id: string;
    title: string;
  }
  let made = 0;
  const create = (): Card => ({ id: `new-${++made}`, title: "" });

  function Cards({ onRemove, layout }: { onRemove?: () => void; layout?: "inline" }) {
    const [rows, setRows] = useState<Card[]>([
      { id: "a", title: "Own your content" },
      { id: "b", title: "Publish" },
    ]);
    return (
      <Repeater
        label="Cards"
        layout={layout}
        rows={rows}
        rowKey={(row) => row.id}
        rowName={(_, index) => `Card ${index + 1}`}
        onChange={setRows}
        onRemove={onRemove}
        createRow={create}
        duplicateRow={(row) => ({ ...row, id: `${row.id}-copy` })}
        max={3}
        min={1}
        renderRow={(row, { update }) => (
          <input
            aria-label={`Title of ${row.id}`}
            value={row.title}
            onChange={(event) => update({ ...row, title: event.target.value })}
          />
        )}
      />
    );
  }
  const titles = () => screen.getAllByRole<HTMLInputElement>("textbox").map((input) => input.value);

  it("adds a row into focus, copies, removes and keeps within its limits", () => {
    const onRemove = vi.fn();
    render(<Cards onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Add row" }));
    expect(titles()).toEqual(["Own your content", "Publish", ""]);
    expect(document.activeElement).toBe(screen.getAllByRole("textbox")[2]);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Add row" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Remove Card 3" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Move Card 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Duplicate Card 1" }));
    expect(titles()).toEqual(["Own your content", "Own your content", "Publish"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Card 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Card 1" }));
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Remove Card 1" }).disabled).toBe(
      true,
    );
  });

  it("applies delayed changes by row key to the latest order and limit", () => {
    let add: ((row: Card) => void) | undefined;
    let update: ((row: Card) => void) | undefined;
    const change = vi.fn();
    const first = { id: "a", title: "First" };
    const second = { id: "b", title: "Second" };
    const reordered = [{ ...second, title: "Edited" }, first];
    const added = { id: "c", title: "Added" };
    const editor = (rows: Card[], max: number) => (
      <Repeater
        label="Cards"
        rows={rows}
        rowKey={(row) => row.id}
        rowName={(row) => row.id}
        onChange={change}
        max={max}
        insertBetween
        renderAdd={(insert, position) => (
          <button
            type="button"
            onClick={() => {
              add = insert;
            }}
          >
            Add at {position}
          </button>
        )}
        renderRow={(row, context) => (
          <button
            type="button"
            onClick={() => {
              update = context.update;
            }}
          >
            Edit {row.id}
          </button>
        )}
      />
    );
    const { rerender } = render(editor([first, second], 4));
    fireEvent.click(screen.getByRole("button", { name: "Add at 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit a" }));
    rerender(editor(reordered, 3));
    act(() => {
      add?.(added);
      add?.({ id: "extra", title: "Beyond the limit" });
    });
    expect(change).toHaveBeenCalledExactlyOnceWith([added, ...reordered]);

    rerender(editor([added, ...reordered], 3));
    const edited = { ...first, title: "Edited first" };
    act(() => update?.(edited));
    expect(change).toHaveBeenLastCalledWith([added, reordered[0], edited]);
  });

  it("keeps a row it may not remove, says why, and groups blocks by their row names", () => {
    const onChange = vi.fn();
    render(
      <Repeater
        label="Modules"
        groupRows
        rows={["Hero", "Panels"]}
        rowKey={(row) => row}
        rowName={(row) => row}
        rowTitle={() => "Banner"}
        onChange={onChange}
        removeBlockedReason={(row) => (row === "Panels" ? "Holds hidden fields" : undefined)}
        renderRow={() => null}
      />,
    );
    const kept = screen.getByRole<HTMLButtonElement>("button", { name: "Remove Panels" });
    expect(kept.getAttribute("aria-disabled")).toBe("true");
    expect(kept.disabled).toBe(false);
    expect(kept.title).toBe("Holds hidden fields");
    fireEvent.click(kept);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("group", { name: "Panels" }).contains(kept)).toBe(true);
    const free = screen.getByRole("button", { name: "Remove Hero" });
    expect(free.getAttribute("aria-disabled")).toBeNull();
    fireEvent.click(free);
    expect(onChange).toHaveBeenCalledWith(["Panels"]);
  });

  it("opens a block with an invalid field, also when the app already asked for it", () => {
    function Required() {
      const closed = useDisclosureSet(["a"]);
      return (
        <form aria-label="Page" onInvalidCapture={() => closed.setOpen("a", true)}>
          <Repeater
            label="Rows"
            rows={["a"]}
            rowKey={(row) => row}
            rowName={(row) => row}
            onChange={() => {}}
            disclosure={closed}
            renderRow={() => <input aria-label="Value" required />}
          />
        </form>
      );
    }
    render(<Required />);
    act(() => void screen.getByRole<HTMLFormElement>("form").checkValidity());
    expect(screen.getByLabelText("Value").closest("[hidden]")).toBeNull();
    const toggle = document.querySelector(".rc-collapse-toggle");
    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
  });

  it("collapses and expands all blocks, and edits a row in an inline line", () => {
    render(<Cards />);
    fireEvent.click(screen.getByRole("button", { name: "Collapse all" }));
    expect(screen.getByLabelText("Title of a").closest("[hidden]")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand all" }));
    expect(screen.getByLabelText("Title of a").closest("[hidden]")).toBeNull();
    cleanup();
    render(<Cards layout="inline" />);
    expect(screen.getByRole("group", { name: "Card 2" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Collapse all" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Title of b"), { target: { value: "Ship" } });
    expect(titles()).toEqual(["Own your content", "Ship"]);
  });

  it("nests: each level moves only its own rows", () => {
    interface Group {
      id: string;
      items: string[];
    }
    function Nested() {
      const [groups, setGroups] = useState<Group[]>([
        { id: "one", items: ["x", "y"] },
        { id: "two", items: [] },
      ]);
      return (
        <Repeater
          label="Groups"
          rows={groups}
          rowKey={(group) => group.id}
          rowName={(group) => group.id}
          onChange={setGroups}
          renderRow={(group, { update }) => (
            <Repeater
              label={`Items of ${group.id}`}
              layout="inline"
              rows={group.items}
              rowKey={(item) => item}
              rowName={(item) => item}
              onChange={(items) => update({ ...group, items })}
              renderRow={(item) => <span>{item}</span>}
            />
          )}
        />
      );
    }
    render(<Nested />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Move x" }), {
      key: "ArrowDown",
      altKey: true,
    });
    const inner = screen.getByRole("list", { name: "Items of one" });
    expect(inner.textContent).toBe("1y2x");
    const outer = screen.getByRole("list", { name: "Groups" });
    expect(outer.firstElementChild?.textContent).toContain("one");
  });
});
