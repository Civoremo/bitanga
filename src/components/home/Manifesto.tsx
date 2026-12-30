"use client";

import { useRef } from "react";
import { manifestoLines } from "@/lib/home";
import { clamp01, useScrollVars } from "@/hooks/useScrollVars";

/**
 * "How we think": four large lines that fill with ink as they scroll into
 * view. `--f` defaults to 1 in CSS, so the text is fully inked without JS,
 * under reduced motion, and when the page cannot scroll.
 */
export function Manifesto() {
  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([]);

  useScrollVars(({ reduced, canScroll, viewportHeight }) => {
    for (const el of lineRefs.current) {
      if (!el) continue;
      let fill = 1;
      if (!reduced && canScroll && viewportHeight > 0) {
        const top = el.getBoundingClientRect().top;
        fill = clamp01(
          (viewportHeight * 0.82 - top) / (viewportHeight * 0.3)
        );
      }
      el.style.setProperty("--f", fill.toFixed(3));
    }
  });

  return (
    <section aria-labelledby="manifesto" className="manifesto">
      <div className="manifesto-inner">
        <h2 id="manifesto" className="manifesto-title">
          How we think
        </h2>
        {manifestoLines.map((line, i) => (
          <p
            key={line}
            className="line"
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
          >
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
