import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import HomePage from "./page";
import { metadata } from "./layout";
import { stackItems, storyChapters, teamPoints } from "@/lib/home";
import { layers } from "@/lib/services";
import { site } from "@/lib/site";

// layout.tsx loads next/font, which only works inside the Next build.
vi.mock("@/lib/fonts", () => ({ fontVariables: "" }));

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.restoreAllMocks();
});

function mockReducedMotion() {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe("Home page", () => {
  it("renders exactly one h1 with the plain headline as its name", () => {
    render(<HomePage />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveAccessibleName(
      "We spec, design and build software your team can run with."
    );
    expect(headings[0].querySelector("[aria-hidden]")).toBeNull();
  });

  it("links the hero calls to action to LinkedIn and #story", () => {
    render(<HomePage />);
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
    expect(
      within(hero).getByRole("link", { name: "Start a project" })
    ).toHaveAttribute("href", site.social.linkedin);
    expect(
      within(hero).getByRole("link", { name: /See how a project gets built/ })
    ).toHaveAttribute("href", "#story");
  });

  it("offers an Explore a layer picker that updates the layer card", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    const group = screen.getByRole("group", { name: "Explore a layer" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual([
      "3",
      "2",
      "1",
      "0",
    ]);
    expect(
      radios.map((r) => (r.closest("label") as HTMLElement).textContent)
    ).toEqual(["Interface", "Logic", "Data", "Delivery"]);
    for (const radio of radios) expect(radio).not.toBeChecked();

    const card = screen
      .getByText("Pick a layer to see what we build there")
      .closest("[aria-live]") as HTMLElement;
    expect(card).toHaveAttribute("aria-live", "polite");
    expect(within(card).queryByRole("list")).toBeNull();

    const data = within(group).getByRole("radio", { name: "Data" });
    await user.click(data);
    expect(data).toBeChecked();
    expect(within(card).getByText("02 · Data")).toBeInTheDocument();
    expect(
      within(card).getByText("Automation, integrations and tooling")
    ).toBeInTheDocument();
    const items = within(card).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(layers[1].items);

    // The stack reflects the choice: Data is chosen, slabs above it lift.
    const slab = (name: string) =>
      document.querySelector(`.slab[data-layer="${name}"]`) as HTMLElement;
    expect(slab("Data")).toHaveClass("is-chosen");
    expect(slab("Logic")).toHaveClass("is-above", "is-dim");
    expect(slab("Delivery")).toHaveClass("is-dim");
    expect(slab("Delivery")).not.toHaveClass("is-above");
  });

  it("hides the stack art and describes it in visually hidden text", () => {
    const { container } = render(<HomePage />);
    const art = container.querySelector(".stack-persp") as HTMLElement;
    expect(art).toHaveAttribute("aria-hidden", "true");
    const description = screen.getByText(/^Illustration: a 3D stack of four/);
    expect(description).toHaveClass("sr-only");
    expect(description.textContent).not.toMatch(/pointer/);
  });

  it("renders the Stack ticker with hidden text and a Pause/Play button", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    const region = screen.getByRole("region", { name: "Stack" });
    expect(
      within(region).getByText(`Stack: ${stackItems.join(", ")}.`)
    ).toHaveClass("sr-only");
    expect(stackItems).toHaveLength(12);

    const pause = within(region).getByRole("button", {
      name: "Pause stack ticker",
    });
    expect(pause).toHaveTextContent("Pause");
    await user.click(pause);
    const play = within(region).getByRole("button", {
      name: "Play stack ticker",
    });
    expect(play).toHaveTextContent("Play");
    expect(region.querySelector(".ticker-track")).toHaveAttribute(
      "data-paused",
      "true"
    );
  });

  it("drops the ticker button under reduced motion", () => {
    mockReducedMotion();
    render(<HomePage />);
    const region = screen.getByRole("region", { name: "Stack" });
    expect(within(region).queryByRole("button")).toBeNull();
  });

  it("renders the How we think manifesto lines", () => {
    render(<HomePage />);
    const section = screen
      .getByRole("heading", { level: 2, name: "How we think" })
      .closest("section") as HTMLElement;
    const lines = Array.from(section.querySelectorAll("p.line")).map(
      (p) => p.textContent
    );
    expect(lines).toEqual([
      "Every product is a system.",
      "Every system starts as a spec.",
      "Every change ships with proof.",
      "Your team keeps all of it.",
    ]);
  });

  it("renders the team section with four h3s in order", () => {
    render(<HomePage />);
    const section = screen.getByRole("region", {
      name: "A project your team understands, and can keep building",
    });
    expect(
      within(section)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent)
    ).toEqual(teamPoints.map((p) => p.title));
    expect(
      within(section).getByText(/everyone knows what \u201cdone\u201d means/)
    ).toBeInTheDocument();
  });

  it("places the story between the manifesto and team", () => {
    const { container } = render(<HomePage />);
    const names = Array.from(container.querySelectorAll("section")).map(
      (s) =>
        s.getAttribute("aria-label") ??
        document.getElementById(s.getAttribute("aria-labelledby") ?? "")
          ?.textContent ??
        (s.querySelector("h1") ? "hero" : "")
    );
    expect(names).toEqual([
      "hero",
      "Stack",
      "How we think",
      "Follow one feature from a spec to production",
      "A project your team understands, and can keep building",
    ]);
  });

  it("gives the hero's #story link a target with five chapters", () => {
    render(<HomePage />);
    const link = screen.getByRole("link", {
      name: /See how a project gets built/,
    });
    const target = document.querySelector(
      link.getAttribute("href") as string
    ) as HTMLElement;
    expect(target).not.toBeNull();
    expect(
      within(target).getByRole("heading", {
        level: 2,
        name: "Follow one feature from a spec to production",
      })
    ).toBeInTheDocument();
    expect(
      within(target)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent)
    ).toEqual(storyChapters.map((c) => c.title));
  });

  it("does not render Selected work or a project list", () => {
    render(<HomePage />);
    expect(
      screen.queryByRole("heading", {
        name: "Projects that blend craft and engineering",
      })
    ).toBeNull();
    expect(screen.queryByRole("list", { name: "Projects" })).toBeNull();
  });

  it("registers no pointer move or enter listeners", () => {
    const targets: EventTarget[] = [];
    const original = EventTarget.prototype.addEventListener;
    vi.spyOn(EventTarget.prototype, "addEventListener").mockImplementation(
      function (this: EventTarget, type, listener, options) {
        if (/^(pointermove|pointerenter|pointerover|mouseenter|mouseover|mousemove)$/.test(type))
          targets.push(this);
        return original.call(this, type, listener, options);
      }
    );
    const { container } = render(<HomePage />);
    // React delegates every event type at its root container; ignore that.
    const own = targets.filter((t) => t !== container);
    expect(own).toEqual([]);
  });
});

describe("site metadata", () => {
  it("uses the Software engineering studio title by default", () => {
    const title = metadata.title as { default: string };
    expect(title.default).toBe("Bitanga — Software engineering studio");
    expect(metadata.openGraph?.title).toBe(
      "Bitanga — Software engineering studio"
    );
  });
});

describe("source imports", () => {
  function files(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) return files(path);
      return /\.(ts|tsx)$/.test(name) ? [path] : [];
    });
  }

  it("no file under src imports three, @react-three or components/three", () => {
    const src = join(process.cwd(), "src");
    const pattern =
      /from\s+["'](three|@react-three\/[^"']+|@\/components\/three[^"']*)["']|import\(\s*["'](three|@react-three\/[^"']+|@\/components\/three[^"']*)["']/;
    const offenders = files(src).filter((file) =>
      pattern.test(readFileSync(file, "utf8"))
    );
    expect(offenders).toEqual([]);
  });
});
