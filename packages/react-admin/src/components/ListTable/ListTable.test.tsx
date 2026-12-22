// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useListSelection } from "../../hooks/index.js";
import { ListTable, type ListColumn } from "./ListTable.js";
import adminCss from "../../admin.css?raw";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

interface Item {
  id: string;
  title: string;
  author: string;
}

const items: Item[] = [
  { id: "a", title: "Seed packets", author: "Ann" },
  { id: "b", title: "Cover crops", author: "Bo" },
];

const columns: ListColumn<Item>[] = [
  { key: "title", header: "Title", render: (item) => item.title, sortable: true, primary: true },
  { key: "author", header: "Author", render: (item) => item.author, sortable: true },
];

describe("ListTable", () => {
  it("shows views, search, sortable headers, row actions and hidden columns", () => {
    const onSort = vi.fn();
    const onSearch = vi.fn();
    const trash = vi.fn();
    render(
      <ListTable
        label="Articles"
        rows={items}
        rowKey={(item) => item.id}
        rowLabel={(item) => item.title}
        columns={columns}
        hiddenColumns={new Set(["title", "missing"])}
        sort={{ key: "title", direction: "asc" }}
        onSort={onSort}
        rowActions={(item) => [
          { key: "edit", label: "Edit", href: `/admin/articles/${item.id}` },
          {
            key: "trash",
            label: "Trash",
            tone: "danger",
            onSelect: trash,
            ariaLabel: `Trash ${item.title}`,
          },
        ]}
        views={{
          label: "Filter by status",
          views: [
            { key: "all", label: "All", count: 2, current: true, href: "/admin/articles" },
            { key: "trash", label: "Trash", count: 0, href: "/admin/articles?status=trash" },
          ],
        }}
        search={{
          label: "Search articles",
          value: "  seed ",
          onChange: () => {},
          onSubmit: onSearch,
        }}
      />,
    );
    const table = screen.getByRole("table", { name: "Articles" });
    // The primary column cannot be hidden; the author column has no hide request.
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["Title", "Author"]);
    const title = within(table).getByRole("columnheader", { name: "Title" });
    expect(title.getAttribute("aria-sort")).toBe("ascending");
    fireEvent.click(within(title).getByRole("button"));
    expect(onSort).toHaveBeenCalledWith({ key: "title", direction: "desc" });
    fireEvent.click(within(table).getByRole("button", { name: "Author" }));
    expect(onSort).toHaveBeenLastCalledWith({ key: "author", direction: "asc" });
    expect(within(table).getAllByRole("link", { name: "Edit" })[0]?.getAttribute("href")).toBe(
      "/admin/articles/a",
    );
    fireEvent.click(within(table).getByRole("button", { name: "Trash Cover crops" }));
    expect(trash).toHaveBeenCalledOnce();
    const views = screen.getByRole("list", { name: "Filter by status" });
    expect(within(views).getByRole("link", { name: "All (2)" }).getAttribute("aria-current")).toBe(
      "page",
    );
    fireEvent.submit(screen.getByRole("search"));
    expect(onSearch).toHaveBeenCalledWith("seed");
  });

  it("selects rows, marks a partial selection and applies bulk actions", () => {
    const apply = vi.fn();
    function Selectable() {
      const selection = useListSelection(items.map((item) => item.id));
      return (
        <ListTable
          label="Articles"
          rows={items}
          rowKey={(item) => item.id}
          rowLabel={(item) => item.title}
          columns={columns}
          selection={selection}
          bulkActions={{ actions: [{ value: "trash", label: "Move to Trash" }], onApply: apply }}
        />
      );
    }
    render(<Selectable />);
    const all = screen.getByRole<HTMLInputElement>("checkbox", { name: "Select all" });
    const apply_ = screen.getByRole("button", { name: "Apply" });
    const choose = screen.getByRole("combobox", { name: "Bulk actions" });
    fireEvent.change(choose, { target: { value: "trash" } });
    expect(apply_.hasAttribute("disabled")).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Seed packets" }));
    expect(all.indeterminate).toBe(true);
    expect(all.checked).toBe(false);
    fireEvent.click(apply_);
    expect(apply).toHaveBeenCalledWith("trash");
    fireEvent.click(all);
    expect(
      screen.getByRole<HTMLInputElement>("checkbox", { name: "Select Cover crops" }).checked,
    ).toBe(true);
    expect(all.indeterminate).toBe(false);
    fireEvent.click(all);
    expect(
      screen.getByRole<HTMLInputElement>("checkbox", { name: "Select Cover crops" }).checked,
    ).toBe(false);
  });

  it("shows the empty text, the loading state and the phone details button", () => {
    const { rerender } = render(
      <ListTable
        label="Trash"
        rows={[]}
        rowKey={(item: Item) => item.id}
        columns={columns}
        empty="Trash is empty."
      />,
    );
    expect(screen.getByRole("cell", { name: "Trash is empty." })).toBeTruthy();
    rerender(
      <ListTable
        label="Trash"
        rows={[]}
        rowKey={(item: Item) => item.id}
        columns={columns}
        loading
        empty="Trash is empty."
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    expect(screen.queryByText("Trash is empty.")).toBeNull();
    rerender(<ListTable label="Trash" rows={items} rowKey={(item) => item.id} columns={columns} />);
    const toggle = screen.getAllByRole("button", { name: "Show more details" })[0];
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    if (toggle) fireEvent.click(toggle);
    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
    expect(toggle?.closest("tr")?.className).toContain("is-expanded");
  });

  it("stacks an opened row's cells under its title at phone width, beside the checkbox", () => {
    const style = document.createElement("style");
    // jsdom has no viewport width and applies only the rules for the screen: make the phone's those.
    style.textContent = `${adminCss.replaceAll("@media (max-width: 760px)", "@media screen")}
      .rc-list-table-wrap .rc-list-table .rc-column-author { width: 7rem; }`;
    document.head.append(style);
    try {
      render(
        <ListTable
          label="Articles"
          rows={items}
          rowKey={(item) => item.id}
          columns={columns}
          selection={{ selected: new Set(), onChange: () => {} }}
        />,
      );
      const toggle = screen.getAllByRole("button", { name: "Show more details" })[0];
      if (toggle) fireEvent.click(toggle);
      const cells = screen
        .getAllByRole("row")
        .slice(1)
        .map((row) => [...row.children].map((cell) => getComputedStyle(cell)));
      expect(cells.map((row) => row.map((cell) => cell.display))).toEqual([
        ["table-cell", "block", "block"],
        ["table-cell", "table-cell", "none"],
      ]);
      // A column width from the app would squeeze the line it became.
      expect(cells[0]?.[2]?.width).toBe("auto");
    } finally {
      style.remove();
    }
  });

  it("links sortable headers when sorting lives in the address", () => {
    render(
      <ListTable
        label="Articles"
        rows={items}
        rowKey={(item) => item.id}
        columns={columns}
        sort={{ key: "author", direction: "desc" }}
        sortHref={(sort) => `?orderby=${sort.key}&order=${sort.direction}`}
      />,
    );
    expect(screen.getByRole("link", { name: "Author" }).getAttribute("href")).toBe(
      "?orderby=author&order=asc",
    );
    expect(screen.getByRole("link", { name: "Title" }).getAttribute("href")).toBe(
      "?orderby=title&order=asc",
    );
  });
});

describe("ListTable detail", () => {
  interface Item {
    id: string;
    name: string;
  }

  const three: Item[] = [
    { id: "a", name: "Alpha" },
    { id: "b", name: "Beta" },
    { id: "c", name: "Gamma" },
  ];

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
});
