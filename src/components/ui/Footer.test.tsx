import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";
import { site } from "@/lib/site";

describe("Footer", () => {
  it("is the #contact landmark with the contact heading", () => {
    render(<Footer />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("id", "contact");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Hiring, or have a project in mind?",
      })
    ).toBeInTheDocument();
  });

  it("links to the studio inbox by its address", () => {
    render(<Footer />);
    const email = screen.getByRole("link", { name: site.email });
    expect(email).toHaveAttribute("href", `mailto:${site.email}`);
  });

  it("links to GitHub, LinkedIn and X", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      site.social.github
    );
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      site.social.linkedin
    );
    expect(screen.getByRole("link", { name: "X" })).toHaveAttribute(
      "href",
      site.social.x
    );
  });

  it("shows the logo beside the © line, hidden from assistive technology", () => {
    const { container } = render(<Footer />);
    const brand = container.querySelector(".footer-brand");
    const logo = brand?.querySelector("svg.brand-logo");
    expect(logo).toHaveClass("footer-logo");
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(brand).toHaveTextContent(`© ${site.name}`);
  });

  it("has no résumé button and no 'Built with' credit", () => {
    const { container } = render(<Footer />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/r[ée]sum[ée]/i);
    expect(text).not.toMatch(/built with/i);
    expect(text).toContain(`© ${site.name}`);
  });
});
