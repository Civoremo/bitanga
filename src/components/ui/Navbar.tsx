"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navItems, site } from "@/lib/site";
import { clamp01, useScrollVars } from "@/hooks/useScrollVars";
import { ThemeSelector } from "./ThemeSelector";

/**
 * Industrial site header. Styling lives in `globals.css` (`.site-*` and
 * `.nav-*` classes). At 1024 px and below the links and right cluster are
 * hidden and the menu button reveals `#mobile-menu`.
 */
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Escape closes the open mobile menu from anywhere inside it, or from the
  // menu button itself (focus stays there right after opening), and returns
  // focus to the menu button.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const active = document.activeElement;
      const onToggle = active !== null && active === toggleRef.current;
      const inMenu = menuRef.current?.contains(active) ?? false;
      if (!onToggle && !inMenu) return;
      event.preventDefault();
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // The mobile menu is hidden by CSS above 1024 px. Close it when the
  // desktop layout starts matching so it does not reappear on narrowing.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const query = window.matchMedia("(min-width: 1025px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Primary">
        <Link href="/" className="nav-brand" onClick={() => setOpen(false)}>
          <span className="nav-mark" aria-hidden="true">
            <span className="nav-mark-dot" />
          </span>
          <span className="nav-brand-name">{site.name}</span>
        </Link>

        <div className="nav-links">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="nav-link"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="nav-cluster">
          <ThemeSelector size="default" legend="hidden" />
          <a href="#contact" className="nav-cta">
            Start a project
          </a>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path
              d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
            />
          </svg>
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="nav-mobile" ref={menuRef}>
          <div className="nav-mobile-links">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="nav-mobile-link"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <ThemeSelector size="large" legend="visible" />
          <a
            href="#contact"
            className="nav-cta nav-cta-block"
            onClick={() => setOpen(false)}
          >
            Start a project
          </a>
        </div>
      )}

      {pathname === "/" && <ScrollProgress />}
    </header>
  );
}

/**
 * Home-only reading-progress bar. Updated through a ref once per animation
 * frame; it is position feedback, not animation, so it also runs under
 * reduced motion (without a transition).
 */
function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useScrollVars(({ viewportHeight }) => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const range = root.scrollHeight - viewportHeight;
    const progress = range > 0 ? clamp01(window.scrollY / range) : 0;
    bar.style.transform = `scaleX(${progress.toFixed(4)})`;
  });

  return (
    <div className="scroll-progress" aria-hidden="true" data-testid="scroll-progress">
      <div ref={barRef} className="scroll-progress-bar" />
    </div>
  );
}
