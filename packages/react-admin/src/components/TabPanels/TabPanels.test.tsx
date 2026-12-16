// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TabPanels } from "./TabPanels.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("TabPanels", () => {
  it.each(["off", "missing"])(
    "keeps an enabled tab reachable when the current key is %s",
    (current) => {
      render(
        <TabPanels
          label="Settings"
          current={current}
          onSelect={vi.fn()}
          tabs={[
            { key: "off", label: "Off", disabled: true, content: "Unavailable" },
            { key: "general", label: "General", content: "General settings" },
          ]}
        />,
      );
      expect(screen.getByRole("tab", { name: "General" }).tabIndex).toBe(0);
      expect(screen.getByRole("tab", { name: "Off" }).tabIndex).toBe(-1);
      expect(screen.getByRole("tabpanel").textContent).toBe("General settings");
    },
  );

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
