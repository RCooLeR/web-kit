// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FormActions, FormTable, FormTableRow } from "./FormTable.js";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("FormTable", () => {
  it("treats a false problem as none", () => {
    const problem: string | false = false;
    render(
      <FormTable>
        <FormTableRow label="Title" error={problem}>
          {(control) => <input {...control} />}
        </FormTableRow>
      </FormTable>,
    );
    const field = screen.getByRole("textbox", { name: "Title" });
    expect(field.hasAttribute("aria-invalid")).toBe(false);
    expect(document.querySelector(".is-invalid, .rc-form-error")).toBeNull();
  });

  it("labels controls and points them at their description and error", () => {
    render(
      <FormTable>
        <FormTableRow
          label="Posts per page"
          description="From 1 to 100."
          error="Enter a whole number."
        >
          {(control) => <input {...control} />}
        </FormTableRow>
        <FormTableRow label="Feed content" group disabled>
          {() => (
            <label>
              <input type="radio" name="feed" />
              Links only
            </label>
          )}
        </FormTableRow>
        <FormActions>
          <button type="submit">Save changes</button>
        </FormActions>
      </FormTable>,
    );
    const field = screen.getByRole("textbox", { name: "Posts per page" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    const described = (field.getAttribute("aria-describedby") ?? "").split(" ");
    expect(described.map((id) => document.getElementById(id)?.textContent)).toEqual([
      "From 1 to 100.",
      "Enter a whole number.",
    ]);
    expect(screen.getByRole("group", { name: "Feed content" }).hasAttribute("disabled")).toBe(true);
    expect(
      screen.getByRole<HTMLInputElement>("radio", { name: "Links only" }).matches(":disabled"),
    ).toBe(true);
  });
});
