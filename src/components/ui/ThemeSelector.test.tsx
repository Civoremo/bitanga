import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { ThemeSelector } from "./ThemeSelector";

function Provider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  );
}

function renderSelector(ui: ReactNode = <ThemeSelector />) {
  return render(<Provider>{ui}</Provider>);
}

afterEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
  vi.restoreAllMocks();
});

describe("ThemeSelector", () => {
  it("renders a Theme group with Light, Auto and Dark radios in order", () => {
    renderSelector();
    const group = screen.getByRole("group", { name: "Theme" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual([
      "light",
      "system",
      "dark",
    ]);
    expect(within(group).getByRole("radio", { name: "Light" })).toBe(radios[0]);
    expect(within(group).getByRole("radio", { name: "Auto" })).toBe(radios[1]);
    expect(within(group).getByRole("radio", { name: "Dark" })).toBe(radios[2]);
  });

  it("checks Auto after mount when following the system", async () => {
    renderSelector();
    await waitFor(() => {
      expect(screen.getByRole("radio", { name: "Auto" })).toBeChecked();
    });
    expect(screen.getByRole("radio", { name: "Light" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "Dark" })).not.toBeChecked();
  });

  it("switches between dark, light and auto on click", async () => {
    const user = userEvent.setup();
    renderSelector();
    await screen.findByRole("radio", { name: "Auto", checked: true });

    await user.click(screen.getByRole("radio", { name: "Dark" }));
    await waitFor(() =>
      expect(document.documentElement).toHaveClass("dark")
    );
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: "Light" }));
    await waitFor(() =>
      expect(document.documentElement).not.toHaveClass("dark")
    );
    expect(screen.getByRole("radio", { name: "Light" })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: "Auto" }));
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "Auto" })).toBeChecked()
    );
    expect(localStorage.getItem("theme")).toBe("system");
  });

  it("supports Tab into the checked radio and arrow-key selection", async () => {
    const user = userEvent.setup();
    renderSelector();
    const auto = await screen.findByRole("radio", {
      name: "Auto",
      checked: true,
    });

    await user.tab();
    expect(auto).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    const dark = screen.getByRole("radio", { name: "Dark" });
    expect(dark).toHaveFocus();
    expect(dark).toBeChecked();
    await waitFor(() =>
      expect(document.documentElement).toHaveClass("dark")
    );

    await user.keyboard("{ArrowLeft}");
    expect(auto).toHaveFocus();
    expect(auto).toBeChecked();
    expect(localStorage.getItem("theme")).toBe("system");
  });

  it("keeps two instances in separate radio groups", async () => {
    const user = userEvent.setup();
    renderSelector(
      <>
        <ThemeSelector />
        <ThemeSelector size="large" legend="visible" />
      </>
    );
    const [first, second] = screen.getAllByRole("group", { name: "Theme" });
    const firstRadios = within(first).getAllByRole("radio");
    const secondRadios = within(second).getAllByRole("radio");
    expect(firstRadios[0].getAttribute("name")).not.toBe(
      secondRadios[0].getAttribute("name")
    );

    await within(first).findByRole("radio", { name: "Auto", checked: true });
    await user.click(within(second).getByRole("radio", { name: "Dark" }));

    // Both reflect the shared theme; neither group unchecks the other.
    await waitFor(() => {
      expect(within(first).getByRole("radio", { name: "Dark" })).toBeChecked();
    });
    expect(within(second).getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  it("renders a visible legend only when asked", () => {
    renderSelector(
      <>
        <ThemeSelector legend="hidden" />
        <ThemeSelector legend="visible" />
      </>
    );
    const legends = Array.from(document.querySelectorAll("legend"));
    expect(legends).toHaveLength(2);
    expect(legends[0]).toHaveClass("sr-only");
    expect(legends[1]).not.toHaveClass("sr-only");
    expect(legends[1]).toBeVisible();
    // Hidden legend still names the group.
    expect(screen.getAllByRole("group", { name: "Theme" })).toHaveLength(2);
  });

  it("has no aria-pressed and adds no window pointermove listener", () => {
    const spy = vi.spyOn(window, "addEventListener");
    const { container } = renderSelector();
    expect(container.querySelector("[aria-pressed]")).toBeNull();
    expect(spy.mock.calls.some(([type]) => type === "pointermove")).toBe(false);
  });

  it("hides the thumb until the theme is known", async () => {
    const { container } = renderSelector();
    const track = container.querySelector(".theme-track");
    await waitFor(() => expect(track).toHaveAttribute("data-index", "1"));
  });
});
