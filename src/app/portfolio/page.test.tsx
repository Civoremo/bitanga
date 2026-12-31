import { describe, it, expect, vi } from "vitest";
import PortfolioPage from "./page";

const redirect = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  permanentRedirect: (url: string) => {
    redirect(url);
    throw new Error("NEXT_REDIRECT");
  },
}));

describe("Portfolio page", () => {
  it("permanently redirects /portfolio to home", () => {
    expect(() => PortfolioPage()).toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/");
  });
});
