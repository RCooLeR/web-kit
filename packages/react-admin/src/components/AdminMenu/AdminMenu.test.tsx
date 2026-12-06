// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AdminMenu, type AdminMenuSection } from "./AdminMenu.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

const sections: AdminMenuSection[] = [
  { key: "overview", label: "Overview", href: "/admin/overview", icon: <svg /> },
  {
    key: "articles",
    label: "Articles",
    href: "/admin/articles",
    items: [
      { key: "all", label: "All articles", href: "/admin/articles", current: true },
      { key: "new", label: "Add new", href: "/admin/articles/new" },
    ],
  },
  {
    key: "editorial",
    label: "Editorial",
    href: "/admin/reviews",
    count: 3,
    countLabel: "3 waiting for review",
    items: [{ key: "reviews", label: "Reviews", href: "/admin/reviews" }],
  },
];

describe("AdminMenu", () => {
  it("marks the current entry and keeps every submenu entry reachable", () => {
    render(<AdminMenu label="Workspace" sections={sections} />);
    const nav = screen.getByRole("navigation", { name: "Workspace" });
    expect(
      within(nav).getByRole("link", { name: "All articles" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      within(nav).getByRole("link", { name: "Articles" }).getAttribute("aria-current"),
    ).toBeNull();
    expect(within(nav).getByRole("link", { name: "Reviews" }).getAttribute("href")).toBe(
      "/admin/reviews",
    );
    expect(nav.querySelector(".rc-admin-menu-section.is-current")?.textContent).toContain(
      "Articles",
    );
    // The count is read out by its meaning, not as a bare number.
    expect(within(nav).getByRole("link", { name: /Editorial/ }).textContent).toContain(
      "3 waiting for review",
    );
  });

  it("announces a section without a submenu as the page when it is current", () => {
    render(
      <AdminMenu
        label="Workspace"
        sections={[{ key: "overview", label: "Overview", href: "/admin/overview", current: true }]}
      />,
    );
    expect(screen.getByRole("link", { name: "Overview" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("hands clicks to onNavigate and folds through its button", () => {
    const navigate = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    function Menu() {
      const [folded, setFolded] = useState(false);
      return (
        <AdminMenu
          label="Workspace"
          sections={sections}
          folded={folded}
          onFoldedChange={setFolded}
          onNavigate={navigate}
        />
      );
    }
    render(<Menu />);
    fireEvent.click(screen.getByRole("link", { name: "Add new" }));
    expect(navigate).toHaveBeenCalledWith(expect.anything(), "/admin/articles/new");
    const fold = screen.getByRole("button", { name: "Collapse menu" });
    expect(fold.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(fold);
    expect(screen.getByRole("navigation").getAttribute("data-folded")).toBe("true");
    expect(screen.getByRole("button", { name: "Expand menu" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });
});
