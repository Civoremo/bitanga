"use client";

import { useId, type Ref } from "react";
import { storyChapters } from "@/lib/home";
import { cn } from "@/lib/utils";

const ROLLERS = [4, 22, 40, 58, 76, 94];

type Props = {
  /** Index of the active chapter. */
  active: number;
  onPick: (index: number) => void;
  /** Receives `--belt` (0..1) for the conveyor and the riding item. */
  beltRef: Ref<HTMLDivElement>;
};

/**
 * "Project stage" picker: five native radios dressed as stations above a
 * conveyor belt. The belt, rollers and riding item are decorative.
 */
export function StoryStations({ active, onPick, beltRef }: Props) {
  const name = useId();

  return (
    <fieldset className="stations">
      <legend className="sr-only">Project stage</legend>
      <div ref={beltRef} className="belt">
        <div className="station-grid">
          {storyChapters.map((chapter, i) => {
            const on = i === active;
            return (
              <label
                key={chapter.short}
                className={cn(
                  "station",
                  on && "is-on",
                  i < active && "is-done"
                )}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name={name}
                  value={String(i)}
                  checked={on}
                  onChange={() => onPick(i)}
                />
                <span className="station-label">
                  <span className="station-lamp" aria-hidden="true" />
                  {chapter.short}
                </span>
                <span className="station-bar" aria-hidden="true" />
                <span className="station-frame" aria-hidden="true" />
                <span className="station-beam" aria-hidden="true" />
              </label>
            );
          })}
        </div>

        <div className="conveyor" aria-hidden="true">
          {ROLLERS.map((left) => (
            <span
              key={left}
              className="roller"
              style={{ left: `calc(${left}% - 8px)` }}
            />
          ))}
        </div>

        <div className="belt-item" aria-hidden="true">
          <div className={cn("belt-item-art", active === 0 && "is-on")}>
            <div className="item-page">
              <span style={{ width: "90%" }} />
              <span style={{ width: "70%" }} />
              <span style={{ width: "85%" }} />
              <span style={{ width: "55%" }} />
            </div>
          </div>
          <div className={cn("belt-item-art", active === 1 && "is-on")}>
            <div className="item-wire">
              <span className="item-wire-wide" />
              <span />
              <span />
            </div>
          </div>
          <div className={cn("belt-item-art", active === 2 && "is-on")}>
            <ItemTrack />
          </div>
          <div className={cn("belt-item-art", active === 3 && "is-on")}>
            <ItemTrack />
            <span className="item-approved">
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
          </div>
          <div className={cn("belt-item-art", active === 4 && "is-on")}>
            <div className="item-box">
              <span className="item-box-tape" />
              <span className="item-box-label">v1.0</span>
            </div>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

/** Small component card with a four-step track (Build and Review items). */
function ItemTrack() {
  return (
    <div className="item-track">
      <span className="item-track-rail" />
      <span className="item-track-dot is-ok" />
      <span className="item-track-dot is-ok" />
      <span className="item-track-dot is-now" />
      <span className="item-track-dot" />
    </div>
  );
}
