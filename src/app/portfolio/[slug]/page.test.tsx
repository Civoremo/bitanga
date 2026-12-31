import { describe, it, expect, vi } from "vitest";
import ProjectPage from "./page";

const redirect = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  permanentRedirect: (url: string) => {
    redirect(url);
    throw new Error("NEXT_REDIRECT");
  },
}));

describe("Project page", () => {
  it("permanently redirects former case-study URLs to home", () => {
    expect(() => ProjectPage()).toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/");
  });
});
