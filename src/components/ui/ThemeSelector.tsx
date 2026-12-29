"use client";

import { useEffect, useId, useState } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

/**
 * Steel three-position theme selector (Light · Auto · Dark).
 *
 * Native radios inside a fieldset/legend give the group name, checked state
 * and arrow-key behaviour for free. The inputs are visually hidden (not
 * `display:none`) so they stay focusable; the visible thumb is decorative.
 * Styling lives in `globals.css` (`.theme-*` classes).
 */
const OPTIONS = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "system", label: "Auto", icon: "auto" },
  { value: "dark", label: "Dark", icon: "moon" },
] as const;

export function ThemeSelector({
  className,
  size = "default",
  legend = "hidden",
}: {
  className?: string;
  size?: "default" | "large";
  legend?: "hidden" | "visible";
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // Animate the thumb only after a user choice, not when the theme loads.
  const [animate, setAnimate] = useState(false);
  // Unique per instance so the navbar and menu selectors never share a group.
  const name = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Before mount the stored theme is unknown: check nothing, hide the thumb.
  const selectedIndex = mounted
    ? OPTIONS.findIndex((option) => option.value === theme)
    : -1;
  const large = size === "large";

  return (
    <fieldset
      className={cn("theme-selector", large && "theme-selector-large", className)}
    >
      <legend className={legend === "visible" ? "theme-legend" : "sr-only"}>
        Theme
      </legend>
      <div className="theme-plate">
        <span className="theme-rivet" aria-hidden="true" />
        <div
          className={cn("theme-track", animate && "can-animate")}
          data-index={selectedIndex >= 0 ? selectedIndex : undefined}
        >
          <div className="theme-thumb" aria-hidden="true">
            <span className="theme-lamp" />
          </div>
          {OPTIONS.map((option, index) => {
            const checked = index === selectedIndex;
            return (
              <label
                key={option.value}
                className={cn("theme-opt", checked && "is-on")}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={checked}
                  onChange={() => {
                    setAnimate(true);
                    setTheme(option.value);
                  }}
                />
                <ThemeIcon name={option.icon} large={large} />
                <span className="theme-label">{option.label}</span>
              </label>
            );
          })}
        </div>
        <span className="theme-rivet" aria-hidden="true" />
      </div>
    </fieldset>
  );
}

function ThemeIcon({
  name,
  large,
}: {
  name: "sun" | "auto" | "moon";
  large: boolean;
}) {
  const px = large ? 15 : 14;
  const common = {
    "aria-hidden": true,
    focusable: false,
    width: px,
    height: px,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
  } as const;

  if (name === "sun") {
    return (
      <svg {...common} strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  if (name === "auto") {
    return (
      <svg {...common} strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg {...common} strokeLinejoin="round">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </svg>
  );
}
