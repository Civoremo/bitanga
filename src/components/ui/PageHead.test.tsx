import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PageHead } from "./PageHead";
import ServicesPage from "@/app/services/page";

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

  it("is used without the grid on the Services page", () => {
    const { container } = render(<ServicesPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Services" })
    ).toBeInTheDocument();
    expect(head(container)).not.toHaveClass("blueprint");
  });
});
