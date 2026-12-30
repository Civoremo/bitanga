import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrandLogo } from "./BrandLogo";
import { BRAND_VIEWBOX } from "./brandLogoPaths";

describe("BrandLogo", () => {
  it("is hidden from assistive technology without a title", () => {
    const { container } = render(<BrandLogo />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("role");
    expect(svg?.querySelector("title")).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("is an image named by its title when given one", () => {
    render(<BrandLogo title="Bitanga Studio" />);
    const img = screen.getByRole("img", { name: "Bitanga Studio" });
    expect(img).not.toHaveAttribute("aria-hidden");
    expect(img.querySelector("title")).toHaveTextContent("Bitanga Studio");
  });

  it("draws the orange letters and the themed outlines from the traced paths", () => {
    const { container } = render(<BrandLogo className="extra" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", BRAND_VIEWBOX);
    expect(svg).toHaveClass("brand-logo", "extra");
    expect(svg).toHaveAttribute("focusable", "false");
    // "Bit" and "Studio" in orange; "Bit" outline and "anga" in the line colour.
    expect(container.querySelectorAll("path.brand-logo-orange")).toHaveLength(2);
    expect(container.querySelectorAll("path.brand-logo-line")).toHaveLength(2);
    for (const path of container.querySelectorAll("path")) {
      expect(path.getAttribute("d")).toMatch(/^M/);
    }
  });
});
