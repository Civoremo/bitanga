import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PageHead } from "./PageHead";
import PortfolioPage from "@/app/portfolio/page";

function head(container: HTMLElement) {
  return container.querySelector(".page-head") as HTMLElement;
}

describe("PageHead", () => {
  it("never draws the blueprint grid", () => {
    const { container } = render(
      <PageHead tag="Services" caption="Four modules" title="Services" />
    );
    expect(head(container)).toHaveClass("page-head");
    expect(head(container)).not.toHaveClass("blueprint");
  });

  it("is used without the grid on the Work page", () => {
    const { container } = render(<PortfolioPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Work" })).toBeInTheDocument();
    expect(head(container)).not.toHaveClass("blueprint");
  });
});
