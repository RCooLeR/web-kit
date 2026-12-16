// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PostBox, PostBoxes, usePostBoxLayout } from "./PostBox.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("PostBox", () => {
  it("collapses and names its handles after the box", () => {
    const toggle = vi.fn();
    const { rerender } = render(
      <PostBox title="SEO" onToggle={toggle} onMoveDown={() => {}}>
        <p>Focus keyword</p>
      </PostBox>,
    );
    const button = screen.getByRole("button", { name: "Toggle panel: SEO" });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "Move SEO box up" }).hasAttribute("disabled")).toBe(
      true,
    );
    fireEvent.click(button);
    expect(toggle).toHaveBeenCalledOnce();
    rerender(
      <PostBox title="SEO" collapsed onToggle={toggle}>
        <p>Focus keyword</p>
      </PostBox>,
    );
    expect(screen.getByText("Focus keyword").closest("[hidden]")).not.toBeNull();
  });

  it("orders, collapses and hides boxes and remembers the layout", () => {
    const boxes = [
      { id: "seo", title: "SEO", render: () => "seo body" },
      { id: "fields", title: "Fields", render: () => "fields body" },
      { id: "revisions", title: "Revisions", render: () => "revisions body" },
    ];
    function Column() {
      const state = usePostBoxLayout({ storageKey: "test.boxes" });
      return <PostBoxes boxes={boxes} state={state} label="Below the editor" />;
    }
    const { unmount } = render(<Column />);
    const titles = () =>
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(titles()).toEqual(["SEO", "Fields", "Revisions"]);
    fireEvent.click(screen.getByRole("button", { name: "Move Revisions box up" }));
    expect(titles()).toEqual(["SEO", "Revisions", "Fields"]);
    fireEvent.click(screen.getByRole("button", { name: "Toggle panel: SEO" }));
    unmount();
    render(<Column />);
    expect(titles()).toEqual(["SEO", "Revisions", "Fields"]);
    expect(
      screen.getByRole("button", { name: "Toggle panel: SEO" }).getAttribute("aria-expanded"),
    ).toBe("false");
    expect(JSON.parse(window.localStorage.getItem("test.boxes") ?? "{}")).toMatchObject({
      order: ["seo", "revisions", "fields"],
      collapsed: ["seo"],
    });
  });

  it("keeps focus on a box moved to the end, where the used button disables itself", () => {
    const boxes = [
      { id: "seo", title: "SEO", render: () => "seo body" },
      { id: "fields", title: "Fields", render: () => "fields body" },
    ];
    function Column() {
      return <PostBoxes boxes={boxes} state={usePostBoxLayout()} />;
    }
    render(<Column />);
    const up = screen.getByRole("button", { name: "Move Fields box up" });
    up.focus();
    fireEvent.click(up);
    expect(up.hasAttribute("disabled")).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Move Fields box down" }),
    );
  });

  it("leaves hidden boxes out of the visible column", () => {
    const { result } = renderHook(() => usePostBoxLayout({ initial: { hidden: ["fields"] } }));
    render(
      <PostBoxes
        boxes={[
          { id: "seo", title: "SEO", render: () => null },
          { id: "fields", title: "Fields", render: () => null },
        ]}
        state={result.current}
      />,
    );
    expect(screen.queryByRole("heading", { name: "Fields" })).toBeNull();
    expect(screen.getByRole("heading", { name: "SEO" })).toBeTruthy();
  });

  it("keeps hidden fields in the form and reveals an invalid field", () => {
    function Editor() {
      const state = usePostBoxLayout();
      return (
        <form aria-label="Editor">
          <button type="button" onClick={() => state.setHidden("seo", true)}>
            Hide SEO
          </button>
          <PostBoxes
            state={state}
            boxes={[
              {
                id: "seo",
                title: "SEO",
                render: () => <input aria-label="Keyword" name="keyword" required />,
              },
            ]}
          />
        </form>
      );
    }
    render(<Editor />);
    const form = screen.getByRole<HTMLFormElement>("form", { name: "Editor" });
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Keyword" });
    fireEvent.change(input, { target: { value: "unsaved" } });
    fireEvent.click(screen.getByRole("button", { name: "Hide SEO" }));
    expect(screen.queryByRole("textbox", { name: "Keyword" })).toBeNull();
    expect(new FormData(form).get("keyword")).toBe("unsaved");

    fireEvent.change(input, { target: { value: "" } });
    act(() => expect(form.checkValidity()).toBe(false));
    expect(screen.getByRole("textbox", { name: "Keyword" })).toBe(input);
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
