import type { CSSProperties, Ref } from "react";
import { layers } from "@/lib/services";

/** Resting separation when scrolling is not used (0.12 + 0.3 x 0.88). */
export const RESTING_EX = 0.384;

type Props = {
  /** Index into `layers` (0 = bottom), or null when nothing is chosen. */
  selected: number | null;
  /** Receives the element whose `--ex` custom property drives separation. */
  stackRef?: Ref<HTMLDivElement>;
};

const captions = [
  "Deploy · Audit",
  "Automate · Integrate",
  "Specs · Features",
  "Design · Tokens",
];

const codeBars = [62, 44, 78, 36, 58, 30];

function SlabArt({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <div className="slab-art slab-art-nodes">
          <span className="slab-wire" />
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="slab-node" />
          ))}
        </div>
      );
    case 1:
      return (
        <div className="slab-art slab-art-cells">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={i < 4 ? "slab-cell is-full" : "slab-cell"} />
          ))}
        </div>
      );
    case 2:
      return (
        <div className="slab-art slab-art-code">
          {codeBars.map((width, i) => (
            <span key={i} className="slab-bar" style={{ width: `${width}%` }} />
          ))}
        </div>
      );
    default:
      return (
        <div className="slab-art slab-art-ui">
          <span className="slab-ui-bar" />
          <span className="slab-ui-block is-amber" />
          <span className="slab-ui-block" />
          <span className="slab-ui-block" />
        </div>
      );
  }
}

/**
 * Decorative steel layer stack for the Home hero. The whole illustration is
 * `aria-hidden`; HomeHero supplies the text alternative.
 */
export function HeroStack({ selected, stackRef }: Props) {
  return (
    <div className="stack-persp" aria-hidden="true">
      <div
        ref={stackRef}
        className="stack"
        style={{ "--ex": RESTING_EX } as CSSProperties}
      >
        {layers.map((layer, i) => {
          const state =
            selected === null
              ? ""
              : selected === i
                ? " is-chosen"
                : i > selected
                  ? " is-above is-dim"
                  : " is-dim";
          return (
            <div
              key={layer.name}
              className={`slab${state}`}
              data-layer={layer.name}
              style={{ "--i": i } as CSSProperties}
            >
              <div className="slab-head">
                <strong>
                  0{i + 1} · {layer.name}
                </strong>
                <span>{captions[i]}</span>
              </div>
              <SlabArt index={i} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
