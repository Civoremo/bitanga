import { describe, it, expect } from "vitest";
import {
  projects,
  featuredProjects,
  getProject,
  projectCategories,
  projectCode,
  adjacentProjects,
} from "./projects";

describe("projects data", () => {
  it("has at least one project", () => {
    expect(projects.length).toBeGreaterThan(0);
  });

  it("has unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every project has a two-stop gradient", () => {
    for (const project of projects) {
      expect(project.gradient).toHaveLength(2);
      for (const stop of project.gradient) {
        expect(stop).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    }
  });

  it("every project has at least one tag", () => {
    for (const project of projects) {
      expect(project.tags.length).toBeGreaterThan(0);
    }
  });
});

describe("featuredProjects", () => {
  it("only includes projects flagged as featured", () => {
    expect(featuredProjects.length).toBeGreaterThan(0);
    expect(featuredProjects.every((p) => p.featured)).toBe(true);
  });
});

describe("getProject", () => {
  it("returns a project by slug", () => {
    const first = projects[0];
    expect(getProject(first.slug)).toEqual(first);
  });

  it("returns every project by its slug", () => {
    for (const project of projects) {
      expect(getProject(project.slug)).toBe(project);
    }
  });

  it("returns undefined for an unknown slug", () => {
    expect(getProject("does-not-exist")).toBeUndefined();
  });
});

describe("projectCategories", () => {
  it("lists the filter categories in order", () => {
    expect(projectCategories).toEqual(["Web", "3D / WebGL", "Product", "Brand"]);
  });

  it("covers every project's category", () => {
    for (const project of projects) {
      expect(projectCategories).toContain(project.category);
    }
  });
});

describe("projectCode", () => {
  it("formats a 1-based, zero-padded register number", () => {
    expect(projectCode(0)).toBe("PRJ-01");
    expect(projectCode(5)).toBe("PRJ-06");
    expect(projectCode(11)).toBe("PRJ-12");
  });
});

describe("adjacentProjects", () => {
  it("wraps around at both ends", () => {
    const first = projects[0];
    const last = projects[projects.length - 1];
    expect(adjacentProjects(first.slug)).toEqual({
      previous: last,
      next: projects[1],
    });
    expect(adjacentProjects(last.slug)?.next).toBe(first);
  });

  it("returns undefined for an unknown slug", () => {
    expect(adjacentProjects("nope")).toBeUndefined();
  });
});
