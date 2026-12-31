"use client";

import { Fragment, useRef, useState, type CSSProperties } from "react";
import { layers } from "@/lib/services";
import { site } from "@/lib/site";
import { clamp01, useScrollVars } from "@/hooks/useScrollVars";
import { HeroStack, RESTING_EX } from "./HeroStack";

const HEADLINE = "We spec, design and build software your team can run with.";

/** Picker order, top slab first: Interface, Logic, Data, Delivery. */
const pickerOrder = [3, 2, 1, 0];

/**
 * Home hero: headline, intro, calls to action and the layer stack with its
 * "Explore a layer" picker. The stack separates as the page scrolls; there
 * are no pointer-driven effects.
 */
export function HomeHero() {
  const [layer, setLayer] = useState<number | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  useScrollVars(({ reduced, canScroll }) => {
    const hero = heroRef.current;
    const stack = stackRef.current;
    if (!hero || !stack) return;
    let ex = RESTING_EX;
    if (!reduced && canScroll) {
      const rect = hero.getBoundingClientRect();
      const progress =
        rect.height > 0 ? clamp01(-rect.top / (rect.height * 0.7)) : 0;
      ex = 0.12 + 0.88 * progress;
    }
    stack.style.setProperty("--ex", ex.toFixed(3));
  });

  const words = HEADLINE.split(" ");
  const chosen = layer === null ? null : layers[layer];

  return (
    <section ref={heroRef} className="hero blueprint">
      <div className="hero-inner">
        <div className="hero-copy">
          <span className="hero-chip">
            <span className="hero-chip-dot" aria-hidden="true" />
            {site.tagline}
          </span>
          <h1 className="hero-h1">
            {words.map((word, i) => (
              <Fragment key={i}>
                <span className="word" style={{ "--w": i } as CSSProperties}>
                  {word}
                </span>
                {i < words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </h1>
          <p className="hero-intro">
            Every project starts as a written spec, is designed and tested
            against it, and ships with the docs and checks your team needs to
            keep going after launch.
          </p>
          <div className="hero-actions">
            <a href={site.social.linkedin} className="hero-btn hero-btn-primary">
              Start a project
            </a>
            <a href="#story" className="hero-btn hero-btn-secondary">
              See how a project gets built
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div className="hero-stack">
          <p className="sr-only">
            Illustration: a 3D stack of four steel layers, interface, logic,
            data and delivery. It separates as you scroll.
          </p>
          <HeroStack selected={layer} stackRef={stackRef} />

          <div className="layer-card" aria-live="polite">
            {chosen === null || layer === null ? (
              <>
                <span className="layer-card-kicker">
                  Four layers, one system
                </span>
                <p className="layer-card-title">
                  Pick a layer to see what we build there
                </p>
              </>
            ) : (
              <>
                <span className="layer-card-kicker">
                  0{layer + 1} · {chosen.name}
                </span>
                <p className="layer-card-title">{chosen.title}</p>
                <ul className="layer-card-list">
                  {chosen.items.map((item) => (
                    <li key={item}>
                      <span className="layer-card-bullet" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <fieldset className="layer-pick">
            <legend className="layer-legend">
              <span className="layer-legend-text">Explore a layer</span>
            </legend>
            <div className="theme-plate layer-plate">
              <div className="layer-grid">
                {pickerOrder.map((i) => {
                  const on = layer === i;
                  return (
                    <label
                      key={layers[i].name}
                      className={on ? "layer-opt is-on" : "layer-opt"}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="hero-layer"
                        value={String(i)}
                        checked={on}
                        onChange={() => setLayer(i)}
                      />
                      <span className="layer-lamp" aria-hidden="true" />
                      <span className="layer-label">{layers[i].name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
