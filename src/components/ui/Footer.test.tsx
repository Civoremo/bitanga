import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";
import { site } from "@/lib/site";

describe("Footer", () => {
  it("is a contentinfo landmark without a contact heading or email", () => {
    render(<Footer />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).not.toHaveAttribute("id", "contact");
    expect(screen.queryByRole("heading", { name: /hiring|project/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /@/ })).toBeNull();
    expect(footer.innerHTML).not.toMatch(/mailto:/i);
    expect(footer.textContent).not.toMatch(/hello@|contact@/i);
  });

  it("links to both GitHub profiles and LinkedIn", () => {
    render(<Footer />);
    expect(
      screen.getByRole("link", { name: "GitHub (Civoremo)" })
    ).toHaveAttribute("href", "https://github.com/Civoremo/");
    expect(
      screen.getByRole("link", { name: "GitHub (aerosticks)" })
    ).toHaveAttribute("href", "https://github.com/aerosticks");
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      site.social.linkedin
    );
    expect(screen.queryByRole("link", { name: "X" })).toBeNull();
  });

  it("shows the logo beside the © line, hidden from assistive technology", () => {
    const { container } = render(<Footer />);
    const brand = container.querySelector(".footer-brand");
    const logo = brand?.querySelector("svg.brand-logo");
    expect(logo).toHaveClass("footer-logo");
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(site.legalName).toBe("Bitanga Studio LLC");
    expect(brand).toHaveTextContent("© Bitanga Studio LLC");
  });

  it("has no résumé button and no 'Built with' credit", () => {
    const { container } = render(<Footer />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/r[ée]sum[ée]/i);
    expect(text).not.toMatch(/built with/i);
    expect(text).toContain(`© ${site.legalName}`);
  });
});
