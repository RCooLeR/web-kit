// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CardPicker } from "./CardPicker.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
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
