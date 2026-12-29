import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProjectRegister } from "./ProjectRegister";
import { projects } from "@/lib/projects";

function renderRegister() {
  return render(<ProjectRegister projects={projects} />);
}

/** Data rows only (skips the header row). */
function bodyRows() {
  const table = screen.getByRole("table");
  const [, body] = within(table).getAllByRole("rowgroup");
  return within(body).queryAllByRole("row");
}

describe("ProjectRegister", () => {
  it("renders a category filter with five radios in order, All checked", () => {
    renderRegister();
    const group = screen.getByRole("group", { name: "Filter by category" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual([
      "All",
      "Web",
      "3D / WebGL",
      "Product",
      "Brand",
    ]);
    expect(within(group).getByRole("radio", { name: "All" })).toBeChecked();
    expect(bodyRows()).toHaveLength(projects.length);
    expect(bodyRows()).toHaveLength(6);
  });

  it("filters rows and announces the count", async () => {
    const user = userEvent.setup();
    renderRegister();
    const count = screen.getByText("6 projects");
    expect(count).toHaveAttribute("aria-live", "polite");

    await user.click(screen.getByRole("radio", { name: "3D / WebGL" }));
    const rows = bodyRows();
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(within(row).getByText("3D / WebGL")).toBeInTheDocument();
    }
    expect(count).toHaveTextContent("2 projects");
    // Register numbers stay tied to the full list.
    expect(within(rows[0]).getByText("PRJ-01")).toBeInTheDocument();
    expect(within(rows[1]).getByText("PRJ-05")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Brand" }));
    expect(bodyRows()).toHaveLength(1);
    expect(count).toHaveTextContent("1 project");
    expect(count).not.toHaveTextContent("projects");

    await user.click(screen.getByRole("radio", { name: "All" }));
    expect(bodyRows()).toHaveLength(6);
    expect(count).toHaveTextContent("6 projects");
  });

  it("supports arrow keys between categories", async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole("radio", { name: "All" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Web" })).toBeChecked();
    expect(bodyRows()).toHaveLength(2);
  });

  it("links each project title to its detail page", () => {
    renderRegister();
    for (const project of projects) {
      expect(
        screen.getByRole("link", { name: project.title })
      ).toHaveAttribute("href", `/portfolio/${project.slug}`);
    }
  });

  it("has a caption and the six column headers", () => {
    renderRegister();
    const table = screen.getByRole("table", { name: "Projects" });
    expect(table.querySelector("caption")).not.toBeNull();
    const headers = within(table).getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual([
      "No.",
      "Project",
      "Client",
      "Year",
      "Category",
      "Stack",
    ]);
    for (const header of headers) {
      expect(header).toHaveAttribute("scope", "col");
    }
    expect(within(table).getAllByRole("rowheader")).toHaveLength(6);
  });

  it("wraps the table in a focusable, named scroll region", () => {
    renderRegister();
    const region = screen.getByRole("region", { name: "Projects" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toContainElement(screen.getByRole("table"));
  });

  it("places the filter before the table", () => {
    renderRegister();
    const group = screen.getByRole("group", { name: "Filter by category" });
    const table = screen.getByRole("table");
    expect(
      group.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
