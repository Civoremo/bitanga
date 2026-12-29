import { describe, it, expect, vi, afterEach } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StorySection } from "./StorySection";
import { storyChapters } from "@/lib/home";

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

/** Queue rAF callbacks so a test can run frames at chosen times. */
function manualFrames() {
  let queue: FrameRequestCallback[] = [];
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    queue.push(cb);
    return queue.length;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  return {
    flush(now: number) {
      const run = queue;
      queue = [];
      act(() => run.forEach((cb) => cb(now)));
    },
  };
}

function stations() {
  return screen.getByRole("group", { name: "Project stage" });
}

function playButton() {
  const section = document.getElementById("story") as HTMLElement;
  return within(section).getByRole("button");
}

describe("StorySection", () => {
  it("renders #story with its heading and five chapter h3s in order", () => {
    render(<StorySection />);
    const section = document.getElementById("story") as HTMLElement;
    expect(section.tagName).toBe("SECTION");
    expect(
      within(section).getByRole("heading", {
        level: 2,
        name: "Follow one feature from a spec to production",
      })
    ).toBeInTheDocument();
    expect(section).toHaveAttribute("aria-labelledby", "story-title");
    expect(
      within(section)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent)
    ).toEqual(storyChapters.map((c) => c.title));
    expect(within(section).getByText("Stage 01 · Spec")).toBeInTheDocument();
  });

  it("lists each chapter's deliverables", () => {
    render(<StorySection />);
    const chapter = screen
      .getByRole("heading", { level: 3, name: "Build it, test it" })
      .closest("li") as HTMLElement;
    expect(
      within(chapter)
        .getAllByRole("listitem")
        .map((li) => li.textContent)
    ).toEqual(["Typed components", "Unit tests per check", "Live preview builds"]);
  });

  it("offers five stage radios with Spec checked at first", () => {
    render(<StorySection />);
    const radios = within(stations()).getAllByRole("radio");
    expect(radios).toHaveLength(5);
    expect(radios.map((r) => r.closest("label")?.textContent)).toEqual([
      "Spec",
      "Design",
      "Build",
      "Review",
      "Ship",
    ]);
    expect(within(stations()).getByRole("radio", { name: "Spec" })).toBeChecked();
    expect(playButton()).toHaveTextContent("Write the spec");
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("picks a stage without scroll room and plays it instantly under reduced motion", async () => {
    mockReducedMotion();
    const user = userEvent.setup();
    render(<StorySection />);

    const build = within(stations()).getByRole("radio", { name: "Build" });
    await user.click(build);
    expect(build).toBeChecked();
    expect(playButton()).toHaveTextContent("Run the tests");

    await user.click(playButton());
    expect(screen.getByRole("status")).toHaveTextContent(
      "Tests: 5 of 5 passing."
    );
    expect(playButton()).toHaveTextContent("Run the tests");

    const build3 = document.querySelector(".station.is-on");
    expect(build3).toHaveTextContent("Build");
    expect(
      Array.from(document.querySelectorAll(".station.is-done")).map(
        (el) => el.textContent
      )
    ).toEqual(["Spec", "Design"]);
  });

  it("shows each stage's done message immediately under reduced motion", async () => {
    mockReducedMotion();
    const user = userEvent.setup();
    render(<StorySection />);
    for (const chapter of storyChapters) {
      await user.click(
        within(stations()).getByRole("radio", { name: chapter.short })
      );
      await user.click(playButton());
      expect(screen.getByRole("status")).toHaveTextContent(chapter.doneMessage);
    }
  });

  it("runs a stage over 2.4 s, then reports it done", async () => {
    const frames = manualFrames();
    vi.spyOn(performance, "now").mockReturnValue(1000);
    const user = userEvent.setup();
    render(<StorySection />);

    await user.click(playButton());
    expect(playButton()).toHaveTextContent("Running…");
    expect(screen.getByRole("status")).toHaveTextContent("Running…");

    const wb = document.querySelector(".wb") as HTMLElement;
    frames.flush(2200);
    expect(wb.style.getPropertyValue("--c0")).toBe("0.500");
    expect(screen.getByRole("status")).toHaveTextContent("Running…");

    frames.flush(3400);
    expect(wb.style.getPropertyValue("--c0")).toBe("1.000");
    expect(screen.getByRole("status")).toHaveTextContent(
      storyChapters[0].doneMessage
    );
    expect(playButton()).toHaveTextContent("Write the spec");
  });

  it("shows the first scene and completed progress without scroll room", () => {
    render(<StorySection />);
    const wb = document.querySelector(".wb") as HTMLElement;
    const scenes = Array.from(wb.querySelectorAll(".wb-scene"));
    expect(scenes).toHaveLength(5);
    expect(scenes[0]).toHaveClass("is-active");
    expect(scenes[1]).toHaveClass("is-after");
    for (let i = 0; i < 5; i++) {
      expect(wb.style.getPropertyValue(`--c${i}`)).toBe("1.000");
    }
    expect(
      Array.from(wb.querySelectorAll(".wb-bar > span:first-child")).map(
        (el) => el.textContent
      )
    ).toEqual([
      "docs/specs/order-tracking.md",
      "Design · Order timeline",
      "Build · src/features/orders",
      "PR · Add live order tracking",
      "Release v1.0",
    ]);
  });

  it("hides the workbench, conveyor and station art from assistive tech", () => {
    render(<StorySection />);
    expect(document.querySelector(".wb")).toHaveAttribute("aria-hidden", "true");
    expect(document.querySelector(".conveyor")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(document.querySelector(".belt-item")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    for (const art of document.querySelectorAll(
      ".station-bar, .station-frame, .station-beam, .station-lamp"
    )) {
      expect(art).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("cancels its frame on unmount", async () => {
    manualFrames();
    const user = userEvent.setup();
    const { unmount } = render(<StorySection />);
    await user.click(playButton());
    unmount();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });
});
