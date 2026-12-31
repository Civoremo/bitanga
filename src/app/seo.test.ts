import { describe, it, expect } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";
import { site } from "@/lib/site";

describe("robots and sitemap", () => {
  it("allows the public site and points at the sitemap", () => {
    const result = robots();
    expect(result.sitemap).toBe(`${site.url}/sitemap.xml`);
    expect(result.rules).toMatchObject({
      userAgent: "*",
      allow: "/",
    });
  });

  it("lists home and services on the studio origin", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      site.url,
      `${site.url}/services`,
    ]);
  });
});
