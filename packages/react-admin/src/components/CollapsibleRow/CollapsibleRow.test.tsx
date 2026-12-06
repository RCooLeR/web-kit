// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CollapsibleRow, revealRow } from "./CollapsibleRow.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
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
