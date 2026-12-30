import { describe, it, expect } from "vitest";
import { manifestoLines, stackItems, storyChapters, teamPoints } from "./home";
import { site } from "./site";

describe("home data", () => {
  it("lists the 14 stack items in order", () => {
    expect(stackItems).toHaveLength(14);
    expect(stackItems[0]).toBe("Next.js");
    expect(stackItems[13]).toBe("Performance budgets");
    expect(new Set(stackItems).size).toBe(stackItems.length);
  });

  it("has four team points with curly quotes kept", () => {
    expect(teamPoints.map((p) => p.title)).toEqual([
      "Fewer surprises",
      "Progress you can review",
      "Quality you can see",
      "Easy handover",
    ]);
    expect(teamPoints[0].body).toContain("\u201cdone\u201d");
    expect(teamPoints[2].body).toContain("someone\u2019s");
  });

  it("has four manifesto lines", () => {
    expect(manifestoLines).toHaveLength(4);
  });

  it("has five story chapters with labels, deliverables and messages", () => {
    expect(storyChapters.map((c) => c.short)).toEqual([
      "Spec",
      "Design",
      "Build",
      "Review",
      "Ship",
    ]);
    expect(storyChapters.map((c) => c.playLabel)).toEqual([
      "Write the spec",
      "Lay out the design",
      "Run the tests",
      "Run the gates",
      "Deploy v1.0",
    ]);
    expect(storyChapters.map((c) => c.doneMessage)).toEqual([
      "Spec approved: 4 of 4 acceptance checks agreed.",
      "Design signed off: every state covered.",
      "Tests: 5 of 5 passing.",
      "Gates: 6 of 6 checks passed. Approved.",
      "Release v1.0 is live and handed over.",
    ]);
    for (const chapter of storyChapters) {
      expect(chapter.gets).toHaveLength(3);
      expect(chapter.body.length).toBeGreaterThan(40);
    }
    expect(storyChapters[0].body).toMatch(/not in week six\.$/);
  });
});

describe("site positioning", () => {
  it("uses the software engineering studio tagline", () => {
    expect(site.tagline).toBe("Software engineering studio");
    expect(site.description).toMatch(
      /^We spec, design and build software your team can run with\./
    );
  });
});
