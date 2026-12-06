// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ScreenHeader } from "./ScreenHeader.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("ScreenHeader", () => {
  it("renders the title with its page action and meta row", () => {
    const add = vi.fn();
    render(
      <ScreenHeader
        title="Articles"
        action={{ label: "Add new", onSelect: add }}
        meta={<span>meta</span>}
      >
        <p>Under the title</p>
      </ScreenHeader>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Articles" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add new" }));
    expect(add).toHaveBeenCalledOnce();
    expect(screen.getByText("meta").parentElement?.className).toBe("rc-screen-meta");
  });

  it("links the page action when it has an address", () => {
    render(<ScreenHeader title="Media" action={{ label: "Upload", href: "/admin/media/new" }} />);
    expect(screen.getByRole("link", { name: "Upload" }).getAttribute("href")).toBe(
      "/admin/media/new",
    );
  });
});
