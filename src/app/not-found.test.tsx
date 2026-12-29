import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import NotFound, { metadata } from "./not-found";
import { metadata as rootMetadata } from "./layout";

// layout.tsx loads next/font, which only works inside the Next build.
vi.mock("@/lib/fonts", () => ({ fontVariables: "" }));

describe("Not found page", () => {
  it("sets the document title to Page not found", () => {
    expect(metadata.title).toBe("Page not found");
    const template = (rootMetadata.title as { template: string }).template;
    expect(template.replace("%s", "Page not found")).toBe(
      "Page not found — Bitanga",
    );
  });

  it("links back to home", () => {
    render(<NotFound />);
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
