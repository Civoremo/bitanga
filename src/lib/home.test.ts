import { describe, it, expect } from "vitest";
import { manifestoLines, stackItems, teamPoints } from "./home";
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
});

describe("site positioning", () => {
  it("uses the software engineering studio tagline", () => {
    expect(site.tagline).toBe("Software engineering studio");
    expect(site.description).toMatch(
      /^We spec, design and build software your team can run with\./
    );
  });
});
