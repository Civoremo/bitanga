"use client";

import { useEffect, useRef } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export type ScrollFrame = {
  /** The user asked for reduced motion. */
  reduced: boolean;
  /** The document is taller than the viewport, so scrolling can happen. */
  canScroll: boolean;
  /** Current viewport height. */
  viewportHeight: number;
};

/**
 * Runs `callback` once on mount and then at most once per animation frame
 * after `scroll` or `resize` (passive listeners), and when the
 * reduced-motion preference changes. The callback should write CSS custom
 * properties through refs; it must not set React state per frame.
 * Listeners and any pending frame are removed on unmount.
 */
export function useScrollVars(callback: (frame: ScrollFrame) => void): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const mql =
      typeof window.matchMedia === "function"
        ? window.matchMedia(REDUCED_QUERY)
        : null;
    let frame = 0;

    const run = () => {
      frame = 0;
      const root = document.documentElement;
      const viewportHeight = window.innerHeight;
      callbackRef.current({
        reduced: Boolean(mql?.matches),
        canScroll: root.scrollHeight > viewportHeight + 1,
        viewportHeight,
      });
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(run);
    };

    run();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    mql?.addEventListener?.("change", schedule);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mql?.removeEventListener?.("change", schedule);
    };
  }, []);
}

/** Clamp to the 0..1 range. */
export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}
