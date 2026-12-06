// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { NavTabs } from "./NavTabs.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("NavTabs", () => {
  it("draws the react-ui tabs in the admin look", () => {
    render(
      <NavTabs
        label="Reading sections"
        items={[
          { key: "home", label: "Homepage", href: "#home", current: true },
          { key: "feeds", label: "Feeds", href: "#feeds" },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Reading sections" });
    expect(nav.className).toBe("tabs rc-nav-tabs");
    expect(within(nav).getByRole("link", { name: "Homepage" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });
});
