// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AdminMenuSection } from "../AdminMenu/index.js";
import { AdminLayout } from "./AdminLayout.js";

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

describe("AdminLayout", () => {
  it("opens the phone menu from the top bar and closes it after navigation", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <AdminLayout
          bar={<span>Site</span>}
          menuButtonLabel="Menu"
          closeMenuLabel="Close menu"
          menu={{ label: "Workspace", sections, onNavigate: (event) => event.preventDefault() }}
        >
          <main>Screen</main>
        </AdminLayout>,
      );
      const layout = container.querySelector(".rc-admin-layout");
      const button = screen.getByRole("button", { name: "Menu" });
      expect(button.getAttribute("aria-controls")).toBe(screen.getByRole("navigation").id);
      fireEvent.click(button);
      expect(layout?.getAttribute("data-menu-open")).toBe("true");
      expect(button.getAttribute("aria-expanded")).toBe("true");
      act(() => {
        vi.runAllTimers();
      });
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close menu" }));
      fireEvent.click(screen.getByRole("link", { name: "Add new" }));
      expect(layout?.getAttribute("data-menu-open")).toBe("false");
      fireEvent.click(button);
      fireEvent.keyDown(document, { key: "Escape" });
      expect(layout?.getAttribute("data-menu-open")).toBe("false");
    } finally {
      vi.useRealTimers();
    }
  });
});
