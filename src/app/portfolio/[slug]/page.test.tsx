import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import ProjectPage, {
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from "./page";
import { projects } from "@/lib/projects";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

async function renderProject(slug: string) {
  const ui = await ProjectPage({ params: Promise.resolve({ slug }) });
  return render(ui);
}

describe("project detail page", () => {
  it("pre-renders one static path per project and nothing else", () => {
    expect(generateStaticParams()).toEqual(
      projects.map((p) => ({ slug: p.slug }))
    );
    expect(generateStaticParams()).toHaveLength(6);
    expect(dynamicParams).toBe(false);
  });

  it("uses the project title and summary for metadata", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "aurora-configurator" }),
    });
    expect(meta.title).toBe("Aurora 3D Configurator");
    expect(meta.description).toBe(projects[0].summary);
  });

  it("renders the title, breadcrumb and spec sheet", async () => {
    await renderProject("aurora-configurator");

    expect(
      screen.getByRole("heading", { level: 1, name: "Aurora 3D Configurator" })
    ).toBeInTheDocument();
    expect(screen.getByText("PRJ-01")).toBeInTheDocument();

    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/portfolio"
    );
    expect(within(crumbs).getByText("Aurora 3D Configurator")).toHaveAttribute(
      "aria-current",
      "page"
    );

    const sheet = screen.getByRole("region", { name: "Spec sheet" });
    const terms = within(sheet)
      .getAllByRole("term")
      .map((t) => t.textContent);
    expect(terms).toEqual(["Client", "Year", "Category", "Stack"]);
    expect(within(sheet).getByText("Aurora Labs")).toBeInTheDocument();
    expect(within(sheet).getByText("2025")).toBeInTheDocument();
    expect(within(sheet).getByText("3D / WebGL")).toBeInTheDocument();
    for (const tag of projects[0].tags) {
      expect(within(sheet).getByText(tag)).toBeInTheDocument();
    }
  });

  it("shows the project's visual with its accent colour, hidden from assistive tech", async () => {
    const { container } = await renderProject("aurora-configurator");
    const visual = container.querySelector(".project-visual") as HTMLElement;
    expect(visual).toHaveAttribute("aria-hidden", "true");
    expect(visual).not.toHaveClass("project-visual-card");
    expect(visual).toHaveTextContent("A3C");
    expect(visual.style.getPropertyValue("--accent")).toBe(projects[0].gradient[0]);
    expect(visual.style.getPropertyValue("--from")).toBe("");
    expect(visual.style.getPropertyValue("--to")).toBe("");
  });

  it("links to previous and next projects, wrapping around", async () => {
    await renderProject("aurora-configurator");
    const pager = screen.getByRole("navigation", { name: "More projects" });
    const last = projects[projects.length - 1];

    const previous = within(pager).getByRole("link", { name: /^Previous/ });
    expect(previous).toHaveAttribute("href", `/portfolio/${last.slug}`);
    expect(previous).toHaveTextContent(last.title);

    const next = within(pager).getByRole("link", { name: /^Next/ });
    expect(next).toHaveAttribute("href", `/portfolio/${projects[1].slug}`);
    expect(next).toHaveTextContent(projects[1].title);
  });

  it("calls notFound for an unknown slug", async () => {
    await expect(
      ProjectPage({ params: Promise.resolve({ slug: "nope" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
