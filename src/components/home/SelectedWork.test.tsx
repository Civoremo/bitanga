import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SelectedWork } from "./SelectedWork";
import { projects } from "@/lib/projects";

function setup() {
  const user = userEvent.setup();
  render(<SelectedWork projects={projects} />);
  const list = screen.getByRole("list", { name: "Projects" });
  const rows = () => within(list).getAllByRole("button");
  const viewer = document.getElementById("work-viewer") as HTMLElement;
  const filter = screen.getByRole("group", {
    name: "Filter projects by category",
  });
  return { user, rows, viewer, filter };
}

function pressed(rows: HTMLElement[]) {
  return rows.filter((r) => r.getAttribute("aria-pressed") === "true");
}

describe("SelectedWork", () => {
  it("renders the heading, a five-way filter and six project buttons", () => {
    const { rows, filter } = setup();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Projects that blend craft and engineering",
      })
    ).toBeInTheDocument();

    const radios = within(filter).getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual([
      "All",
      "Web",
      "3D / WebGL",
      "Product",
      "Brand",
    ]);
    expect(within(filter).getByRole("radio", { name: "All" })).toBeChecked();

    expect(rows()).toHaveLength(6);
    expect(rows()[0]).toHaveAttribute("aria-pressed", "true");
    expect(pressed(rows())).toHaveLength(1);
    for (const row of rows()) {
      expect(row).toHaveAttribute("aria-controls", "work-viewer");
    }
    expect(screen.getByText("Select a project to preview it")).toBeInTheDocument();
  });

  it("selects a project on click and updates the viewer", async () => {
    const { user, rows, viewer } = setup();
    await user.click(rows()[2]);
    expect(rows()[2]).toHaveAttribute("aria-pressed", "true");
    expect(rows()[0]).toHaveAttribute("aria-pressed", "false");

    expect(
      within(viewer).getByText("Case 03 · Nebula Immersive Brand Site")
    ).toBeInTheDocument();
    expect(within(viewer).getByText("Brand · 2024")).toBeInTheDocument();

    const summary = within(viewer).getByText(projects[2].summary);
    expect(summary).not.toHaveAttribute("aria-live");

    const link = within(viewer).getByRole("link", {
      name: /Read the case study.*Nebula Immersive Brand Site/,
    });
    expect(link).toHaveAttribute("href", "/portfolio/nebula-brand");
  });

  it("selects with the keyboard and ignores hover", async () => {
    const { user, rows } = setup();
    await user.hover(rows()[4]);
    expect(rows()[0]).toHaveAttribute("aria-pressed", "true");

    rows()[1].focus();
    await user.keyboard("{Enter}");
    expect(rows()[1]).toHaveAttribute("aria-pressed", "true");
    rows()[3].focus();
    await user.keyboard(" ");
    expect(rows()[3]).toHaveAttribute("aria-pressed", "true");
    expect(pressed(rows())).toHaveLength(1);
  });

  it("filters to Brand, selecting the only row and keeping it on next/previous", async () => {
    const { user, rows, viewer, filter } = setup();
    await user.click(within(filter).getByRole("radio", { name: "Brand" }));
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveAttribute("aria-pressed", "true");
    expect(rows()[0]).toHaveTextContent("Nebula Immersive Brand Site");

    await user.click(within(viewer).getByRole("button", { name: "Next project" }));
    expect(rows()[0]).toHaveAttribute("aria-pressed", "true");
    await user.click(
      within(viewer).getByRole("button", { name: "Previous project" })
    );
    expect(rows()[0]).toHaveAttribute("aria-pressed", "true");
    expect(within(viewer).getByText("1 / 1")).toBeInTheDocument();
  });

  it("cycles within the filtered list and wraps around", async () => {
    const { user, rows, viewer, filter } = setup();
    await user.click(within(filter).getByRole("radio", { name: "Web" }));
    expect(rows().map((r) => r.querySelector(".wrow-title")?.textContent)).toEqual([
      "Meridian Data Canvas",
      "Pulse Realtime Dashboard",
    ]);
    expect(rows()[0]).toHaveAttribute("aria-pressed", "true");
    expect(within(viewer).getByText("1 / 2")).toBeInTheDocument();

    const next = within(viewer).getByRole("button", { name: "Next project" });
    await user.click(next);
    expect(rows()[1]).toHaveAttribute("aria-pressed", "true");
    expect(within(viewer).getByText("2 / 2")).toBeInTheDocument();
    await user.click(next);
    expect(rows()[0]).toHaveAttribute("aria-pressed", "true");
    expect(
      within(viewer).getByText("Case 02 · Meridian Data Canvas")
    ).toBeInTheDocument();

    await user.click(
      within(viewer).getByRole("button", { name: "Previous project" })
    );
    expect(rows()[1]).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps the selection when the filter still shows it", async () => {
    const { user, rows, filter } = setup();
    await user.click(rows()[5]); // Pulse (Web)
    await user.click(within(filter).getByRole("radio", { name: "Web" }));
    expect(rows()[1]).toHaveAttribute("aria-pressed", "true");
    await user.click(within(filter).getByRole("radio", { name: "All" }));
    expect(rows()[5]).toHaveAttribute("aria-pressed", "true");
  });

  describe("screen-reader announcements", () => {
    const announcer = () => screen.getByTestId("work-announcer");
    const line = (index: number, at: number, of: number) =>
      `${projects[index].title}, ${at} of ${of}. ${projects[index].summary}`;

    it("has one polite live region that is empty on first load", () => {
      const { viewer } = setup();
      expect(announcer()).toHaveAttribute("aria-live", "polite");
      expect(announcer()).toHaveClass("sr-only");
      expect(announcer()).toBeEmptyDOMElement();
      expect(document.querySelectorAll("[aria-live]")).toHaveLength(1);
      expect(viewer.querySelector("[aria-live]")).toBeNull();
    });

    it("announces name, position and summary when a row is selected", async () => {
      const { user, rows } = setup();
      await user.click(rows()[3]);
      expect(announcer()).toHaveTextContent(line(3, 4, 6));
      expect(projects[3].title).toBe("Forge Design System");
    });

    it("does not re-announce when the selected row is pressed again", async () => {
      const { user, rows } = setup();
      await user.click(rows()[0]);
      expect(announcer()).toBeEmptyDOMElement();
    });

    it("announces on Previous/Next with the position in the current filter", async () => {
      const { user, viewer, filter } = setup();
      await user.click(within(filter).getByRole("radio", { name: "Web" }));
      await user.click(within(viewer).getByRole("button", { name: "Next project" }));
      expect(announcer()).toHaveTextContent(line(5, 2, 2));
      await user.click(
        within(viewer).getByRole("button", { name: "Previous project" })
      );
      expect(announcer()).toHaveTextContent(line(1, 1, 2));
    });

    it("combines the count and the new selection into one message when the filter moves it", async () => {
      const { user, filter } = setup();
      await user.click(within(filter).getByRole("radio", { name: "Brand" }));
      expect(announcer().textContent).toBe(`1 project. ${line(2, 1, 1)}`);
    });

    it("announces only the count when the filter keeps the selection", async () => {
      const { user, rows, filter } = setup();
      await user.click(rows()[5]); // Pulse (Web)
      await user.click(within(filter).getByRole("radio", { name: "Web" }));
      expect(announcer().textContent).toBe("2 projects.");
      await user.click(within(filter).getByRole("radio", { name: "All" }));
      expect(announcer().textContent).toBe("6 projects.");
    });
  });

  it("shows the project's visual with its accent colour, hidden from assistive tech", async () => {
    const { user, rows, viewer } = setup();
    const visual = viewer.querySelector(".project-visual") as HTMLElement;
    expect(visual).toHaveAttribute("aria-hidden", "true");
    expect(visual).toHaveClass("project-visual-card");
    expect(visual).toHaveTextContent("A3C");
    expect(visual.style.getPropertyValue("--accent")).toBe(projects[0].gradient[0]);
    expect(visual.style.getPropertyValue("--from")).toBe("");
    expect(visual.style.getPropertyValue("--to")).toBe("");

    await user.click(rows()[3]);
    const next = viewer.querySelector(".project-visual") as HTMLElement;
    expect(next).toHaveTextContent("FDS");
    expect(next.style.getPropertyValue("--accent")).toBe(projects[3].gradient[0]);
  });
});
