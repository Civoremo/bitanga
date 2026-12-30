"use client";

import { useState } from "react";
import { stackItems } from "@/lib/home";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * Scrolling band of technologies. It moves for longer than five seconds, so
 * it has a Pause/Play button (WCAG 2.2.2). Under reduced motion it does not
 * move and the button is not rendered.
 */
export function StackTicker() {
  const [playing, setPlaying] = useState(true);
  const reduced = usePrefersReducedMotion();

  return (
    <section aria-label="Stack" className="ticker">
      <div className="ticker-row">
        <div className="ticker-window" aria-hidden="true">
          <div
            className="ticker-track"
            data-paused={playing ? undefined : "true"}
          >
            {[0, 1].map((copy) =>
              stackItems.map((item) => (
                <span key={`${copy}-${item}`} className="ticker-item">
                  {item}
                  <span className="ticker-dot" />
                </span>
              ))
            )}
          </div>
        </div>
        <p className="sr-only">Stack: {stackItems.join(", ")}.</p>
        {!reduced && (
          <button
            type="button"
            className="ticker-toggle"
            aria-label={playing ? "Pause stack ticker" : "Play stack ticker"}
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </div>
    </section>
  );
}
