import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { Navbar } from "./Navbar";
import { navItems, site } from "@/lib/site";

// Navbar reads the current path to mark the active link.
const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
}));

afterEach(() => {
  nav.pathname = "/";
});

function renderNavbar() {
  return render(
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <Navbar />
    </ThemeProvider>
  );
}

/** True when `a` comes before `b` in document order. */
function precedes(a: Node, b: Node) {
  return Boolean(
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
  );
}

describe("Navbar", () => {
  it("renders a link for every nav item", () => {
    renderNavbar();
    for (const item of navItems) {
      // The mobile menu is not rendered until opened, so there should be
      // exactly one of each here.
      expect(
        screen.getByRole("link", { name: item.label })
      ).toBeInTheDocument();
    }
  });

  it("marks the home link as the current page", () => {
    renderNavbar();
    const home = screen.getByRole("link", { name: "Home" });
    expect(home).toHaveAttribute("aria-current", "page");
  });

  it("links the wordmark to the home page with the name Bitanga", () => {
    renderNavbar();
    const brand = screen.getByRole("link", { name: "Bitanga" });
    expect(brand).toHaveAttribute("href", "/");
  });

  it("shows the logo in place of the text wordmark", () => {
    renderNavbar();
    const brand = screen.getByRole("link", { name: "Bitanga" });
    const logo = brand.querySelector("svg.brand-logo");
    expect(logo).toHaveClass("nav-logo");
    // The link carries the name; the logo itself is decorative.
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(brand.textContent).toBe("");
  });

  it("places the theme selector in the nav between the links and the CTA", () => {
    renderNavbar();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const selector = within(nav).getByRole("group", { name: "Theme" });
    const lastLink = within(nav).getByRole("link", {
      name: navItems[navItems.length - 1].label,
    });
    const cta = within(nav).getByRole("link", { name: "Start a project" });

    expect(precedes(lastLink, selector)).toBe(true);
    expect(precedes(selector, cta)).toBe(true);
    expect(cta).toHaveAttribute("href", site.social.linkedin);

    // No theme control outside the header.
    const header = screen.getByRole("banner");
    for (const group of screen.getAllByRole("group", { name: "Theme" })) {
      expect(header).toContainElement(group);
    }
    expect(document.querySelector("[aria-pressed]")).toBeNull();
  });

  it("opens the mobile menu when the toggle is pressed", async () => {
    const user = userEvent.setup();
    renderNavbar();

    const toggle = screen.getByRole("button", { name: /toggle menu/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "mobile-menu");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    // Mobile menu duplicates the nav links, so each label now appears twice.
    expect(screen.getAllByRole("link", { name: "Home" })).toHaveLength(2);
  });

  it("shows links, a Theme group and the CTA in the menu, in order", async () => {
    const user = userEvent.setup();
    const { container } = renderNavbar();
    await user.click(screen.getByRole("button", { name: /toggle menu/i }));

    const menu = container.querySelector("#mobile-menu") as HTMLElement;
    expect(menu).not.toBeNull();

    const links = within(menu).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual([
      ...navItems.map((item) => item.label),
      "Start a project",
    ]);
    const group = within(menu).getByRole("group", { name: "Theme" });
    const cta = within(menu).getByRole("link", { name: "Start a project" });
    expect(cta).toHaveAttribute("href", site.social.linkedin);

    expect(precedes(links[navItems.length - 1], group)).toBe(true);
    expect(precedes(group, cta)).toBe(true);
    expect(screen.getAllByRole("group", { name: "Theme" })).toHaveLength(2);
  });

  it("keeps the menu open when choosing a theme and closes it on link click", async () => {
    const user = userEvent.setup();
    const { container } = renderNavbar();
    const toggle = screen.getByRole("button", { name: /toggle menu/i });
    await user.click(toggle);

    const menu = container.querySelector("#mobile-menu") as HTMLElement;
    await user.click(within(menu).getByRole("radio", { name: "Dark" }));
    expect(container.querySelector("#mobile-menu")).not.toBeNull();
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    // jsdom cannot navigate; stop the real navigation but keep React handlers.
    menu.addEventListener("click", (event) => event.preventDefault());
    await user.click(within(menu).getByRole("link", { name: "Services" }));
    expect(container.querySelector("#mobile-menu")).toBeNull();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  describe("Escape in the mobile menu", () => {
    async function openMenu() {
      const user = userEvent.setup();
      const utils = renderNavbar();
      const toggle = screen.getByRole("button", { name: /toggle menu/i });
      await user.click(toggle);
      const menu = utils.container.querySelector("#mobile-menu") as HTMLElement;
      return { user, toggle, menu, container: utils.container };
    }

    it("closes the menu from a link and returns focus to the menu button", async () => {
      const { user, toggle, menu, container } = await openMenu();
      within(menu).getByRole("link", { name: "Services" }).focus();
      await user.keyboard("{Escape}");
      expect(container.querySelector("#mobile-menu")).toBeNull();
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(toggle).toHaveFocus();
    });

    it("closes the menu from a theme radio", async () => {
      const { user, toggle, menu, container } = await openMenu();
      within(menu).getByRole("radio", { name: "Dark" }).focus();
      await user.keyboard("{Escape}");
      expect(container.querySelector("#mobile-menu")).toBeNull();
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(toggle).toHaveFocus();
    });

    it("closes the menu from the Start a project link", async () => {
      const { user, toggle, menu, container } = await openMenu();
      within(menu).getByRole("link", { name: "Start a project" }).focus();
      await user.keyboard("{Escape}");
      expect(container.querySelector("#mobile-menu")).toBeNull();
      expect(toggle).toHaveFocus();
    });

    it("closes the menu when focus is still on the menu button after opening", async () => {
      const { user, toggle, container } = await openMenu();
      expect(toggle).toHaveFocus();
      expect(toggle).toHaveAttribute("aria-expanded", "true");
      await user.keyboard("{Escape}");
      expect(container.querySelector("#mobile-menu")).toBeNull();
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(toggle).toHaveFocus();
    });

    it("does nothing when the menu is closed", async () => {
      const user = userEvent.setup();
      const { container } = renderNavbar();
      const toggle = screen.getByRole("button", { name: /toggle menu/i });
      toggle.focus();
      await user.keyboard("{Escape}");
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(container.querySelector("#mobile-menu")).toBeNull();
      expect(toggle).toHaveFocus();
    });
  });

  it("renders a hidden scroll-progress bar as the last child of the header on Home", () => {
    renderNavbar();
    const header = screen.getByRole("banner");
    const bar = screen.getByTestId("scroll-progress");
    expect(bar).toHaveAttribute("aria-hidden", "true");
    expect(header.lastElementChild).toBe(bar);
  });

  it("does not render the scroll-progress bar on other pages", () => {
    nav.pathname = "/services";
    renderNavbar();
    expect(screen.queryByTestId("scroll-progress")).toBeNull();
  });

  it("points both Start a project links at LinkedIn and closes the menu", async () => {
    const user = userEvent.setup();
    const { container } = renderNavbar();
    await user.click(screen.getByRole("button", { name: /toggle menu/i }));

    const ctas = screen.getAllByRole("link", { name: "Start a project" });
    expect(ctas).toHaveLength(2);
    for (const cta of ctas) {
      expect(cta).toHaveAttribute("href", site.social.linkedin);
    }

    const menu = container.querySelector("#mobile-menu") as HTMLElement;
    menu.addEventListener("click", (event) => event.preventDefault());
    await user.click(within(menu).getByRole("link", { name: "Start a project" }));
    expect(container.querySelector("#mobile-menu")).toBeNull();
  });

  describe("when the viewport widens to the desktop layout", () => {
    const originalMatchMedia = window.matchMedia;
    const DESKTOP_QUERY = "(min-width: 1025px)";
    let desktopListeners: Array<(event: MediaQueryListEvent) => void>;

    beforeEach(() => {
      desktopListeners = [];
      window.matchMedia = ((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: (
          type: string,
          listener: (event: MediaQueryListEvent) => void
        ) => {
          if (type === "change" && query === DESKTOP_QUERY) {
            desktopListeners.push(listener);
          }
        },
        removeEventListener: (
          type: string,
          listener: (event: MediaQueryListEvent) => void
        ) => {
          if (type === "change" && query === DESKTOP_QUERY) {
            desktopListeners = desktopListeners.filter((l) => l !== listener);
          }
        },
        dispatchEvent: vi.fn(),
      })) as unknown as typeof window.matchMedia;
    });

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
    });

    it("closes the open mobile menu", async () => {
      const user = userEvent.setup();
      const { container } = renderNavbar();
      const toggle = screen.getByRole("button", { name: /toggle menu/i });
      await user.click(toggle);
      expect(container.querySelector("#mobile-menu")).not.toBeNull();
      expect(desktopListeners).toHaveLength(1);

      act(() => {
        for (const listener of desktopListeners) {
          listener({ matches: true, media: DESKTOP_QUERY } as MediaQueryListEvent);
        }
      });

      expect(container.querySelector("#mobile-menu")).toBeNull();
      expect(toggle).toHaveAttribute("aria-expanded", "false");
    });

    it("removes its listener on unmount", () => {
      const { unmount } = renderNavbar();
      expect(desktopListeners).toHaveLength(1);
      unmount();
      expect(desktopListeners).toHaveLength(0);
    });
  });
});
