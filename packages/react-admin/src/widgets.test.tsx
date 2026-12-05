// @vitest-environment jsdom
// The editing controls: choices, switches, sortable and collapsible rows, repeaters, pickers,
// popovers, dialogs and the message with an undo.
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CardPicker } from "./CardPicker.js";
import { CollapsibleRow, revealRow } from "./CollapsibleRow.js";
import { Dialog } from "./Dialog.js";
import { FormTable, FormTableRow } from "./FormTable.js";
import { InputGroup } from "./InputGroup.js";
import { ListTable, type ListColumn } from "./ListTable.js";
import { Pagination } from "./Pagination.js";
import { Popover } from "./Popover.js";
import { usePostBoxLayout } from "./PostBox.js";
import { Repeater } from "./Repeater.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { Snackbar, type SnackbarNotice } from "./Snackbar.js";
import { SortableList, moveItem } from "./SortableList.js";
import { Switch } from "./Switch.js";
import { TabPanels } from "./TabPanels.js";
import { useDisclosureSet } from "./useDisclosureSet.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("SegmentedControl", () => {
  it("is a group of radios that reports the chosen value", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Spacing"
        value="two"
        onChange={onChange}
        options={[
          { value: "one", label: "One" },
          { value: "two", label: "Two" },
          { value: "three", label: "Three", disabled: true },
        ]}
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "Spacing" })).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Two" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Three" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "One" }));
    expect(onChange).toHaveBeenCalledWith("one");
  });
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

describe("CollapsibleRow", () => {
  it("keeps a closed body mounted and shows the summary only while closed", () => {
    function Module() {
      const [open, setOpen] = useState(false);
      return (
        <CollapsibleRow
          title="Hero"
          summary="Grow a site"
          open={open}
          onToggle={() => setOpen(!open)}
        >
          <input aria-label="Heading" defaultValue="Grow a site" />
        </CollapsibleRow>
      );
    }
    render(<Module />);
    const toggle = screen.getByRole("button", { name: /Hero/ });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByLabelText("Heading").closest("[hidden]")).not.toBeNull();
    expect(screen.getByText("Grow a site")).toBeTruthy();
    fireEvent.click(toggle);
    expect(screen.getByLabelText("Heading").closest("[hidden]")).toBeNull();
    expect(screen.queryByText("Grow a site")).toBeNull();
  });

  function Nested({ onToggle }: { onToggle: (row: string) => void }) {
    const [outer, setOuter] = useState(false);
    const [inner, setInner] = useState(false);
    return (
      <form aria-label="Page">
        <CollapsibleRow
          group
          title="Section"
          open={outer}
          onToggle={() => {
            onToggle("outer");
            setOuter((open) => !open);
          }}
          actions={<button type="button">Copy section</button>}
        >
          <CollapsibleRow
            title="Card"
            open={inner}
            onToggle={() => {
              onToggle("inner");
              setInner((open) => !open);
            }}
          >
            <input aria-label="Heading" required />
            <input aria-label="Link" required />
          </CollapsibleRow>
        </CollapsibleRow>
      </form>
    );
  }
  const shown = (label: string) => screen.getByLabelText(label).closest("[hidden]") === null;

  it("opens the closed rows around invalid controls once each, the outer one first", () => {
    const onToggle = vi.fn();
    render(<Nested onToggle={onToggle} />);
    act(() => void screen.getByRole<HTMLFormElement>("form").checkValidity());
    expect(onToggle.mock.calls).toEqual([["outer"], ["inner"]]);
    expect(shown("Heading")).toBe(true);
    expect(screen.getByRole("button", { name: /Card/ }).getAttribute("aria-expanded")).toBe("true");
  });

  it("reveals an element at once, and names the whole row when it is a group", () => {
    const onToggle = vi.fn();
    render(<Nested onToggle={onToggle} />);
    const group = screen.getByRole("group", { name: "Section" });
    expect(group.contains(screen.getByRole("button", { name: "Copy section" }))).toBe(true);
    act(() => {
      revealRow(screen.getByRole("button", { name: "Copy section" }));
      expect(onToggle).not.toHaveBeenCalled();
      revealRow(screen.getByLabelText("Link"));
      expect(shown("Link")).toBe(true);
    });
    expect(onToggle.mock.calls).toEqual([["inner"], ["outer"]]);
    expect(shown("Link")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /Section/ }));
    expect(shown("Link")).toBe(false);
  });
});

describe("TabPanels", () => {
  it("moves between tabs with the arrows, over a disabled one, and keeps panels when asked", () => {
    function Settings({ keepMounted }: { keepMounted?: boolean }) {
      const [current, setCurrent] = useState("general");
      return (
        <TabPanels
          label="Field settings"
          current={current}
          onSelect={setCurrent}
          keepMounted={keepMounted}
          tabs={[
            { key: "general", label: "General", content: <input aria-label="Label" /> },
            { key: "off", label: "Off", content: "off", disabled: true },
            { key: "rules", label: "Rules", content: <input aria-label="Rule" /> },
          ]}
        />
      );
    }
    render(<Settings />);
    const general = screen.getByRole("tab", { name: "General" });
    general.focus();
    fireEvent.keyDown(general, { key: "ArrowRight" });
    const rules = screen.getByRole("tab", { name: "Rules" });
    expect(rules.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(rules);
    expect(screen.queryByLabelText("Label")).toBeNull();
    expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe(rules.id);
    fireEvent.keyDown(rules, { key: "Home" });
    expect(document.activeElement).toBe(general);
    cleanup();
    render(<Settings keepMounted />);
    expect(screen.getByLabelText("Rule").closest("[hidden]")).not.toBeNull();
  });
});

describe("Popover and Dialog", () => {
  function Adder({ onPick }: { onPick?: () => void }) {
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLButtonElement>(null);
    return (
      <>
        <button ref={anchor} type="button" onClick={() => setOpen(true)}>
          Add module
        </button>
        <input aria-label="Elsewhere" />
        <Popover open={open} onClose={() => setOpen(false)} anchorRef={anchor} label="Modules">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onPick?.();
            }}
          >
            Hero
          </button>
        </Popover>
      </>
    );
  }

  it("takes focus, gives it back on Escape and closes on a press elsewhere", async () => {
    vi.useFakeTimers();
    render(<Adder />);
    const anchor = screen.getByRole("button", { name: "Add module" });
    anchor.focus();
    fireEvent.click(anchor);
    await act(() => vi.runAllTimersAsync());
    expect(screen.getByRole("dialog", { name: "Modules" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Hero" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(anchor);

    fireEvent.click(anchor);
    fireEvent.pointerDown(anchor);
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.pointerDown(screen.getByLabelText("Elsewhere"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("leaves focus where the app put it while closing", async () => {
    vi.useFakeTimers();
    render(<Adder onPick={() => screen.getByLabelText("Elsewhere").focus()} />);
    fireEvent.click(screen.getByRole("button", { name: "Add module" }));
    await act(() => vi.runAllTimersAsync());
    fireEvent.click(screen.getByRole("button", { name: "Hero" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Elsewhere"));
  });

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

describe("CardPicker", () => {
  it("narrows by search and group, moves with the arrows and skips a full choice", () => {
    const onSelect = vi.fn();
    render(
      <CardPicker
        label="Modules"
        searchLabel="Search modules"
        groups={[{ key: "text", label: "Text" }]}
        onSelect={onSelect}
        empty="Nothing found"
        options={[
          { value: "hero", label: "Hero", keywords: "banner" },
          { value: "quote", label: "Quote", group: "text" },
          { value: "cta", label: "CTA bar", disabled: true },
        ]}
      />,
    );
    const cards = () =>
      [...document.querySelectorAll(".rc-picker-card")].map((card) => card.textContent);
    const hero = screen.getByRole("button", { name: "Hero" });
    expect(hero.getAttribute("aria-pressed")).toBeNull();
    expect(hero.tabIndex).toBe(0);
    const search = screen.getByRole("searchbox", { name: "Search modules" });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(document.activeElement).toBe(hero);
    fireEvent.keyDown(hero, { key: "End" });
    const cta = screen.getByRole("button", { name: "CTA bar" });
    expect(document.activeElement).toBe(cta);
    expect(cta.tabIndex).toBe(0);
    fireEvent.click(cta);
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.change(search, { target: { value: "BANNER" } });
    expect(cards()).toEqual(["Hero"]);
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(screen.getByRole("status").textContent).toBe("Nothing found");
    fireEvent.change(search, { target: { value: "" } });
    fireEvent.click(screen.getByRole("radio", { name: "Text" }));
    expect(cards()).toEqual(["Quote"]);
    fireEvent.click(screen.getByRole("button", { name: "Quote" }));
    expect(onSelect).toHaveBeenCalledWith("quote");
  });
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

describe("list table detail, pagination focus and layout keys", () => {
  const columns: ListColumn<Item>[] = [{ key: "name", header: "Name", render: (row) => row.name }];

  it("puts a detail under its row or in its place, and a panel above the rows", () => {
    const table = (replace: boolean) => (
      <ListTable
        label="Fields"
        rows={three}
        rowKey={(row) => row.id}
        columns={columns}
        panel={<span>bulk editor</span>}
        detail={{ keys: new Set(["b"]), render: (row) => `editing ${row.name}`, replace }}
      />
    );
    const lines = () => screen.getAllByRole("row").map((row) => row.textContent);
    const { rerender } = render(table(false));
    expect(lines()).toEqual(["Name", "bulk editor", "Alpha", "Beta", "editing Beta", "Gamma"]);
    rerender(table(true));
    expect(lines()).toEqual(["Name", "bulk editor", "Alpha", "editing Beta", "Gamma"]);
  });

  it("moves focus to the way back when the next page is the last", () => {
    function Pages() {
      const [page, setPage] = useState(1);
      return <Pagination page={page} pageCount={2} onPage={setPage} />;
    }
    render(<Pages />);
    const next = screen.getByRole("button", { name: "Next page" });
    next.focus();
    fireEvent.click(next);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Previous page" }));
  });

  it("reads the layout of another storage key without a remount", () => {
    window.localStorage.setItem("boxes.b", JSON.stringify({ collapsed: ["seo"] }));
    const { result, rerender } = renderHook(({ storageKey }) => usePostBoxLayout({ storageKey }), {
      initialProps: { storageKey: "boxes.a" },
    });
    expect(result.current.isCollapsed("seo")).toBe(false);
    rerender({ storageKey: "boxes.b" });
    expect(result.current.isCollapsed("seo")).toBe(true);
    act(() => result.current.toggle("seo"));
    expect(window.localStorage.getItem("boxes.a")).toBeNull();
  });
});
