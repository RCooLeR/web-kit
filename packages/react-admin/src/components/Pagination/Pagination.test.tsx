// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Pagination } from "./Pagination.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("Pagination", () => {
  it("moves through numbered pages and commits a typed page", () => {
    const onPage = vi.fn();
    render(<Pagination page={2} pageCount={4} total={70} onPage={onPage} />);
    expect(screen.getByText("70 items")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "First page" }));
    expect(onPage).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(onPage).toHaveBeenLastCalledWith(4);
    const field = screen.getByRole("spinbutton", { name: "Current page" });
    fireEvent.change(field, { target: { value: "9" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onPage).toHaveBeenLastCalledWith(4);
  });

  it("offers previous and next only for a cursor list", () => {
    const onPage = vi.fn();
    render(
      <Pagination
        page={1}
        hasNext
        onPage={onPage}
        labels={{ page: (page) => `Сторінка ${page}` }}
      />,
    );
    expect(screen.queryByRole("button", { name: "Last page" })).toBeNull();
    expect(screen.getByRole("button", { name: "Previous page" }).hasAttribute("disabled")).toBe(
      true,
    );
    expect(screen.getByText("Сторінка 1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPage).toHaveBeenCalledWith(2);
  });

  it("renders links for addressable pages and hides itself on a single page", () => {
    const { container, rerender } = render(
      <Pagination page={1} pageCount={3} hrefFor={(page) => `?paged=${page}`} />,
    );
    expect(screen.getByRole("link", { name: "Next page" }).getAttribute("href")).toBe("?paged=2");
    expect(screen.queryByRole("link", { name: "Previous page" })).toBeNull();
    rerender(<Pagination page={1} pageCount={1} total={3} />);
    expect(container.querySelector(".rc-pagination-links")).toBeNull();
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
});
