import { describe, it, expect } from "vitest";
import { services, getService, process, layers } from "./services";

describe("services data", () => {
  it("has unique slugs", () => {
    const slugs = services.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every service has deliverables", () => {
    for (const service of services) {
      expect(service.deliverables.length).toBeGreaterThan(0);
    }
  });

});

describe("layers", () => {
  it("lists the four hero layers bottom to top, three items each", () => {
    expect(layers.map((layer) => layer.name)).toEqual([
      "Delivery",
      "Data",
      "Logic",
      "Interface",
    ]);
    for (const layer of layers) {
      expect(layer.title.length).toBeGreaterThan(0);
      expect(layer.items).toHaveLength(3);
    }
    expect(layers[1].title).toBe("APIs, data and real-time sync");
  });
});

describe("getService", () => {
  it("returns a service by slug", () => {
    const first = services[0];
    expect(getService(first.slug)).toEqual(first);
  });

  it("returns undefined for an unknown slug", () => {
    expect(getService("nope")).toBeUndefined();
  });
});

describe("process", () => {
  it("has the four stages in order", () => {
    expect(process.map((stage) => [stage.step, stage.title])).toEqual([
      ["Stage 01", "Discover"],
      ["Stage 02", "Design"],
      ["Stage 03", "Build"],
      ["Stage 04", "Launch & evolve"],
    ]);
    for (const stage of process) {
      expect(stage.description.length).toBeGreaterThan(0);
    }
  });
});
