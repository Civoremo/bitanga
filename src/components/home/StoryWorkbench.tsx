import type { CSSProperties, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

/**
 * The story workbench: five stacked scenes (spec, design, build, review,
 * ship) for the order-tracking example. Purely visual and `aria-hidden`;
 * the chapter text and status line carry the meaning.
 *
 * Each scene reads its progress from `--c` (mapped from `--c0`…`--c4` on
 * the workbench). Reveals use CSS only:
 * - `.rv`  fades and lifts in as `--c` passes `--s` (rate `--k`, default 8)
 * - `.fd`  fades in, `.fd-out` fades out (no movement)
 * All `--c` default to 1, so without JS every scene is complete.
 */

type Vars = Record<`--${string}`, string | number>;

/** Reveal start (and optional rate) as inline custom properties. */
function at(start: number, rate?: number, extra?: CSSProperties) {
  const vars: Vars = { "--s": start };
  if (rate !== undefined) vars["--k"] = rate;
  return { ...vars, ...extra } as CSSProperties;
}

function Tick() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

type SceneProps = {
  index: number;
  active: number;
  title: string;
  pending: string;
  done: string;
  /** `--c` value at which the badge switches from pending to done. */
  threshold: number;
  columns: string;
  rows?: string;
  children: ReactNode;
};

function Scene({
  index,
  active,
  title,
  pending,
  done,
  threshold,
  columns,
  rows,
  children,
}: SceneProps) {
  const place =
    index === active ? "is-active" : index < active ? "is-before" : "is-after";
  return (
    <div
      className={cn("wb-scene", place)}
      data-scene={index}
      style={{ "--c": `var(--c${index})` } as CSSProperties}
    >
      <div className="wb-bar">
        <span>{title}</span>
        <span className="wb-badges">
          <span className="wb-badge fd-out" style={at(threshold)}>
            {pending}
          </span>
          <span className="wb-badge wb-badge-done fd" style={at(threshold, 20)}>
            {done}
          </span>
        </span>
      </div>
      <div
        className="wb-body blueprint"
        style={{ gridTemplateColumns: columns, gridTemplateRows: rows }}
      >
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Order timeline (design artboard and build preview)                */
/* ---------------------------------------------------------------- */

type TimelineProps = {
  cell: number;
  node: number;
  labelSize: number;
  railTop: number;
  fillStart: number;
  /** Reveal starts for Placed, Packed and Shipped. */
  marks: [number, number, number];
  style?: CSSProperties;
  className?: string;
};

function Timeline({
  cell,
  node,
  labelSize,
  railTop,
  fillStart,
  marks,
  style,
  className,
}: TimelineProps) {
  const half = cell / 2;
  const steps = ["Placed", "Packed", "Shipped", "Delivered"];
  return (
    <div
      className={cn("wb-timeline", className)}
      style={{ gridTemplateColumns: `repeat(4, ${cell}px)`, ...style }}
    >
      <span
        className="wb-timeline-rail"
        style={{ left: half, right: half, top: railTop }}
      />
      <span
        className="wb-progress wb-timeline-fill"
        style={at(fillStart, 3, {
          left: half,
          top: railTop,
          "--w": `${cell * 2}px`,
        } as CSSProperties)}
      />
      {steps.map((step, i) => (
        <div key={step} className="wb-timeline-step">
          <span className="wb-node" style={{ width: node, height: node }}>
            {i < 2 ? (
              <span className="wb-node-ok fd" style={at(marks[i], 12)}>
                <Tick />
              </span>
            ) : null}
            {i === 2 ? (
              <span className="wb-node-now fd" style={at(marks[2], 12)} />
            ) : null}
          </span>
          <span
            className="wb-timeline-label"
            style={{ fontSize: labelSize, fontWeight: i === 2 ? 800 : 500 }}
          >
            {step}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Scene 0: spec                                                     */
/* ---------------------------------------------------------------- */

const checks = [
  "Status updates within seconds of a change",
  "Works with keyboard and screen readers",
  "Clear message when tracking is down",
  "Support sees the same timeline",
];

const questions = [
  { q: "Live updates or refresh?", a: "Live, streamed to the page", tilt: -2 },
  { q: "Who sees internal notes?", a: "Support only", tilt: 1.5 },
  { q: "What if a carrier is down?", a: "Show the last known status", tilt: -1 },
];

const flow = [
  "Customer opens an order",
  "Timeline loads from the API",
  "Status events stream in",
];

function SpecScene({ active }: { active: number }) {
  return (
    <Scene
      index={0}
      active={active}
      title="docs/specs/order-tracking.md"
      pending="Draft"
      done="Approved"
      threshold={0.88}
      columns="minmax(0, 1.45fr) minmax(0, 1fr)"
    >
      <div className="wb-card wb-doc-card rv" style={at(0)}>
        <strong className="wb-doc-title">Feature spec: order tracking</strong>
        <div className="wb-field rv" style={at(0.06)}>
          <span className="wb-kicker">Goal</span>
          <span className="wb-text">
            Let customers see where their order is without calling support.
          </span>
        </div>
        <div className="wb-pills rv" style={at(0.12)}>
          <span className="wb-kicker wb-full">Who it’s for</span>
          <span className="wb-pill">Customers</span>
          <span className="wb-pill">Support team</span>
          <span className="wb-pill">Operations</span>
        </div>
        <span className="wb-kicker rv" style={at(0.18)}>
          Acceptance checks
        </span>
        {checks.map((text, i) => (
          <div key={text} className="wb-check-row rv" style={at(0.2 + i * 0.06)}>
            <span className="wb-check">
              <span className="wb-check-on fd" style={at(0.5 + i * 0.07, 12)}>
                <Tick />
              </span>
            </span>
            {text}
          </div>
        ))}
        <div className="wb-field wb-push rv" style={at(0.4)}>
          <span className="wb-kicker">Out of scope</span>
          <span className="wb-struck">SMS notifications (next phase)</span>
        </div>
      </div>

      <div className="wb-col wb-hide-sm">
        <span className="wb-kicker rv" style={at(0.04)}>
          Open questions
        </span>
        {questions.map((item, i) => (
          <div
            key={item.q}
            className="wb-note fd"
            style={at(0.08 + i * 0.06, 10, {
              transform: `rotate(${item.tilt}deg)`,
            })}
          >
            <span className="wb-note-q">{item.q}</span>
            <span className="wb-note-a fd" style={at(0.3 + i * 0.12, 10)}>
              → {item.a}
            </span>
            <span className="wb-note-stamp fd" style={at(0.34 + i * 0.12, 12)}>
              RESOLVED
            </span>
          </div>
        ))}
        <span className="wb-kicker wb-gap-top rv" style={at(0.55)}>
          Flow
        </span>
        <div className="wb-flow-list">
          {flow.map((step, i) => (
            <div key={step} className="wb-flow rv" style={at(0.6 + i * 0.08)}>
              <span className="wb-flow-step">{step}</span>
              {i < flow.length - 1 ? <span className="wb-flow-arrow">↓</span> : null}
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}

/* ---------------------------------------------------------------- */
/* Scene 1: design                                                   */
/* ---------------------------------------------------------------- */

const tokens = [
  { swatch: "#12161c", name: "--ink", ratio: "15.85:1" },
  { swatch: "#4a5563", name: "--muted", ratio: "6.62:1" },
  { swatch: "#5b636d", name: "--edge", ratio: "5.32:1" },
  { swatch: "#6d28d9", name: "--focus", ratio: "6.21:1" },
  { swatch: "#166534", name: "--status-ok", ratio: "6.23:1" },
];

const typeSamples = [
  { font: "var(--font-display), sans-serif", weight: 700, name: "Space Grotesk", role: "Display" },
  { font: "var(--font-sans), sans-serif", weight: 400, name: "Inter", role: "Body" },
  { font: "var(--font-mono), monospace", weight: 400, name: "JetBrains Mono", role: "Labels" },
];

function DesignScene({ active }: { active: number }) {
  return (
    <Scene
      index={1}
      active={active}
      title="Design · Order timeline"
      pending="In review"
      done="Signed off"
      threshold={0.9}
      columns="minmax(0, 1.5fr) minmax(0, 1fr)"
    >
      <div className="wb-card wb-artboard">
        <div className="wb-kicker wb-split">
          <span>Artboard · Order timeline</span>
          <span>Desktop</span>
        </div>
        <div className="wb-artboard-stage">
          <div className="wb-measured">
            <Timeline
              className="rv"
              style={at(0.05)}
              cell={88}
              node={28}
              labelSize={11}
              railTop={13}
              fillStart={0.17}
              marks={[0.13, 0.21, 0.31]}
            />
            <span className="wb-measure-h fd" style={at(0.4, 12)}>
              <span className="wb-measure-line" />
              <span className="wb-measure-text">88 px</span>
            </span>
            <span className="wb-measure-v fd" style={at(0.46, 12)}>
              <span className="wb-measure-line" />
              <span className="wb-measure-text">28</span>
            </span>
          </div>
          <div className="wb-eta rv" style={at(0.5)}>
            <span className="wb-eta-text">Shipped · arriving Thursday</span>
            <span className="wb-fake-btn">
              Track details
              <span className="wb-fake-focus fd" style={at(0.58, 12)} />
            </span>
          </div>
          <span className="wb-focus-note rv" style={at(0.6)}>
            Focus: 2 px outline, 2 px offset
          </span>
        </div>
        <div className="wb-states">
          <div className="wb-state rv" style={at(0.65)}>
            <span className="wb-state-box">
              <span className="wb-skeleton">
                <span />
                <span style={{ width: "60%" }} />
              </span>
            </span>
            <span className="wb-kicker">Loading</span>
          </div>
          <div className="wb-state rv" style={at(0.71)}>
            <span className="wb-state-box">
              <span className="wb-delay">Delayed 1 day</span>
            </span>
            <span className="wb-kicker">Delayed</span>
          </div>
          <div className="wb-state rv" style={at(0.77)}>
            <span className="wb-state-box">
              <span className="wb-down">
                Tracking is down.
                <br />
                Last status: Packed
              </span>
            </span>
            <span className="wb-kicker">Unavailable</span>
          </div>
        </div>
      </div>

      <div className="wb-col wb-hide-sm">
        <div className="wb-card wb-panel rv" style={at(0.1)}>
          <span className="wb-kicker">Tokens · contrast</span>
          {tokens.map((token, i) => (
            <div key={token.name} className="wb-token rv" style={at(0.2 + i * 0.06)}>
              <span className="wb-swatch" style={{ background: token.swatch }} />
              <span className="wb-grow">{token.name}</span>
              <span className="wb-strong">{token.ratio}</span>
            </div>
          ))}
          <span className="wb-measured-on rv" style={at(0.5)}>
            Measured on #edf0f2
          </span>
        </div>
        <div className="wb-card wb-panel rv" style={at(0.5)}>
          <span className="wb-kicker">Type</span>
          {typeSamples.map((sample, i) => (
            <div key={sample.name} className="wb-type rv" style={at(0.55 + i * 0.06)}>
              <span
                className="wb-type-aa"
                style={{ fontFamily: sample.font, fontWeight: sample.weight }}
              >
                Aa
              </span>
              <span className="wb-type-name">{sample.name}</span>
              <span className="wb-kicker wb-type-role">{sample.role}</span>
            </div>
          ))}
        </div>
        <div className="wb-signed rv" style={at(0.88)}>
          ✓ Every state designed, AA contrast
        </div>
      </div>
    </Scene>
  );
}

/* ---------------------------------------------------------------- */
/* Scene 2: build                                                    */
/* ---------------------------------------------------------------- */

const codeLines = [
  "export function OrderTimeline({ orderId }: Props) {",
  "  const { data, error } = useOrderEvents(orderId);",
  "  if (error) return <TrackingUnavailable />;",
  "",
  "  return (",
  '    <ol aria-label="Order progress">',
  "      {STEPS.map((step) => (",
  "        <TimelineStep key={step.id} {...step}",
  "          done={data?.reached.has(step.id)}",
  "          current={data?.current === step.id} />",
  "      ))}",
  "    </ol>",
  "  );",
  "}",
];

const testNames = [
  "shows each step in order",
  "marks the current step for screen readers",
  "updates when a status event arrives",
  "shows a message if tracking fails",
  "support view matches the customer view",
];

function BuildScene({ active }: { active: number }) {
  return (
    <Scene
      index={2}
      active={active}
      title="Build · src/features/orders"
      pending="Writing"
      done="Green"
      threshold={0.94}
      columns="minmax(0, 1.4fr) minmax(0, 1fr)"
    >
      <div className="wb-card wb-editor wb-hide-sm">
        <div className="wb-tabs">
          <span className="wb-tab is-open">OrderTimeline.tsx</span>
          <span className="wb-tab">OrderTimeline.test.tsx</span>
        </div>
        <div className="wb-code">
          {codeLines.map((line, i) => (
            <div
              key={i}
              className={cn("wb-code-line", (i === 8 || i === 9) && "is-hot")}
            >
              <span className="wb-code-no">{i + 1}</span>
              <span className="wb-code-text" style={at(0.02 + i * 0.03)}>
                {line}
              </span>
            </div>
          ))}
        </div>
        <div className="wb-editor-foot">
          <span>TypeScript · strict</span>
          <span className="fd" style={at(0.45, 12)}>
            0 type errors
          </span>
        </div>
      </div>

      <div className="wb-col">
        <div className="wb-card wb-preview rv" style={at(0.1)}>
          <div className="wb-preview-bar">
            <span>Preview · localhost:3000</span>
            <span className="wb-hot">
              <span className="wb-hot-dot" />
              hot reload
            </span>
          </div>
          <div className="wb-preview-stage">
            <Timeline
              className="rv"
              style={at(0.2)}
              cell={60}
              node={18}
              labelSize={9}
              railTop={8}
              fillStart={0.32}
              marks={[0.28, 0.36, 0.46]}
            />
          </div>
        </div>
        <div className="wb-terminal wb-grow-col">
          <span className="wb-term-dim rv" style={at(0.48)}>
            $ npm test
          </span>
          {testNames.map((name, i) => {
            const pass = 0.56 + i * 0.07;
            return (
              <div key={name} className="wb-test rv" style={at(0.5 + i * 0.02)}>
                <span className="wb-test-mark">
                  <span className="wb-test-wait fd-out" style={at(pass)}>
                    ○
                  </span>
                  <span className="wb-test-pass fd" style={at(pass, 20)}>
                    ✓
                  </span>
                </span>
                <span>{name}</span>
              </div>
            );
          })}
          <span className="wb-test-total fd" style={at(0.94, 20)}>
            Tests 5 passed (5)
          </span>
        </div>
      </div>
    </Scene>
  );
}

/* ---------------------------------------------------------------- */
/* Scene 3: review                                                   */
/* ---------------------------------------------------------------- */

const gates = [
  { name: "Lint", tool: "eslint", label: "Lint" },
  { name: "Types", tool: "tsc --noEmit", label: "Types" },
  { name: "Tests", tool: "vitest", label: "Tests" },
  { name: "A11y gate", tool: "keyboard + contrast", label: "A11y" },
  { name: "Security gate", tool: "deps + secrets", label: "Security" },
  { name: "Build", tool: "next build", label: "Build" },
];

const diff = [
  { sign: " ", code: "<OrderHeader order={order} />" },
  { sign: "-", code: "<p>Call support for an update.</p>" },
  { sign: "+", code: "<OrderTimeline orderId={order.id} />" },
  { sign: "+", code: "<LiveRegion source={order.events} />" },
  { sign: " ", code: "<OrderItems items={order.items} />" },
];

function ReviewScene({ active }: { active: number }) {
  return (
    <Scene
      index={3}
      active={active}
      title="PR · Add live order tracking"
      pending="Open"
      done="Approved"
      threshold={0.9}
      columns="minmax(0, 1.45fr) minmax(0, 1fr)"
      rows="auto minmax(0, 1fr)"
    >
      <div className="wb-card wb-gates">
        <div className="wb-gate-row">
          <span className="wb-gate-rail" />
          <span
            className="wb-progress wb-gate-fill"
            style={at(0.1, 1.5, { "--w": "84%" } as CSSProperties)}
          />
          {gates.map((gate, i) => (
            <div key={gate.label} className="wb-gate">
              <span className="wb-node wb-gate-node">
                <span className="wb-node-ok fd" style={at(0.12 + i * 0.1, 14)}>
                  <Tick />
                </span>
              </span>
              {gate.label}
            </div>
          ))}
        </div>
      </div>

      <div className="wb-card wb-diff rv" style={at(0.05)}>
        <div className="wb-diff-file">src/app/orders/[id]/page.tsx</div>
        <div className="wb-diff-lines">
          {diff.map((line, i) => (
            <div
              key={i}
              className={cn(
                "wb-diff-line",
                line.sign === "-" && "is-del",
                line.sign === "+" && "is-add"
              )}
            >
              <span className="wb-diff-sign">{line.sign}</span>
              <span>{line.code}</span>
            </div>
          ))}
        </div>
        <div className="wb-comment rv" style={at(0.45)}>
          <span className="wb-kicker">Review comment</span>
          New statuses are announced to screen readers without moving focus.
          Nice.
          <span className="wb-comment-ok fd" style={at(0.7, 14)}>
            RESOLVED
          </span>
        </div>
      </div>

      <div className="wb-card wb-panel wb-checks rv wb-hide-sm" style={at(0.1)}>
        <span className="wb-kicker">Checks</span>
        {gates.map((gate, i) => (
          <div key={gate.name} className="wb-check-line">
            <span className="wb-ring">
              <span className="wb-ring-ok fd" style={at(0.12 + i * 0.1, 14)}>
                <Tick />
              </span>
            </span>
            <span className="wb-grow">{gate.name}</span>
            <span className="wb-tool">{gate.tool}</span>
          </div>
        ))}
        <span className="wb-stamp fd" style={at(0.9, 10)}>
          APPROVED
        </span>
      </div>
    </Scene>
  );
}

/* ---------------------------------------------------------------- */
/* Scene 4: ship                                                     */
/* ---------------------------------------------------------------- */

// Full class names, so Tailwind's content scan keeps the CSS rules.
const deployLog = [
  { text: "$ git tag v1.0 && git push --tags", tone: "is-dim", start: 0.04 },
  { text: "▸ next build", tone: "is-plain", start: 0.12 },
  { text: "✓ compiled, pages pre-rendered", tone: "is-ok", start: 0.2 },
  { text: "▸ deploying to production", tone: "is-plain", start: 0.28 },
  { text: "✓ health checks passing", tone: "is-ok", start: 0.36 },
  { text: "✓ live in production", tone: "is-live", start: 0.44 },
];

const handover = [
  { title: "Spec & decisions", note: "docs/specs/", bg: "#f4f6f8", y: 0, r: -7.5 },
  { title: "Tests in CI", note: "unit + end-to-end", bg: "#e2e6ea", y: 44, r: -2.5 },
  { title: "A11y & security", note: "gate reports", bg: "#d5dae0", y: 88, r: 2.5 },
  { title: "Docs & runbook", note: "README · RUNBOOK", bg: "#c3c9d0", y: 132, r: 7.5 },
];

function ShipScene({ active }: { active: number }) {
  return (
    <Scene
      index={4}
      active={active}
      title="Release v1.0"
      pending="Deploying"
      done="Live"
      threshold={0.7}
      columns="minmax(0, 1fr) minmax(0, 1fr)"
    >
      <div className="wb-col wb-hide-sm">
        <div className="wb-terminal">
          {deployLog.map((line) => (
            <span
              key={line.text}
              className={cn("wb-log rv", line.tone)}
              style={at(line.start, 10, {
                "--dy": "6px",
              } as CSSProperties)}
            >
              {line.text}
            </span>
          ))}
        </div>
        <div className="wb-card wb-panel wb-grow-col rv" style={at(0.2)}>
          <div className="wb-kicker wb-split">
            <span>Work remaining</span>
            <span>Illustrative</span>
          </div>
          <svg
            className="wb-burn"
            viewBox="0 0 300 110"
            preserveAspectRatio="none"
            width="100%"
            height="100%"
          >
            <line x1="0" y1="108" x2="300" y2="108" stroke="var(--edge)" strokeWidth="1.5" />
            <line
              x1="0"
              y1="6"
              x2="300"
              y2="108"
              stroke="var(--mink)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <polyline
              className="wb-burn-line"
              points="0,6 40,16 80,20 120,44 160,52 200,74 240,86 270,100 300,108"
              fill="none"
              stroke="var(--amber)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="360"
            />
          </svg>
        </div>
      </div>

      <div className="wb-col">
        <span className="wb-kicker rv" style={at(0.4)}>
          Handover kit
        </span>
        <div className="wb-kit">
          {handover.map((doc, i) => (
            <div
              key={doc.title}
              className="wb-kit-doc"
              style={at(0.45 + i * 0.07, 6, {
                background: doc.bg,
                "--y": `${doc.y}px`,
                "--r": `${doc.r}deg`,
              } as CSSProperties)}
            >
              <strong>{doc.title}</strong>
              <span>{doc.note}</span>
            </div>
          ))}
        </div>
        <div className="wb-notes rv" style={at(0.85)}>
          <span className="wb-kicker">Release notes · v1.0</span>
          <span className="wb-text">
            Live order tracking for customers and the support team, with
            keyboard and screen-reader support.
          </span>
        </div>
      </div>
    </Scene>
  );
}

type Props = {
  /** Index of the visible scene. */
  active: number;
  /** Receives `--c0`…`--c4`. */
  workbenchRef: Ref<HTMLDivElement>;
};

export function StoryWorkbench({ active, workbenchRef }: Props) {
  return (
    <div className="wb-persp">
      <div ref={workbenchRef} className="wb" aria-hidden="true">
        <SpecScene active={active} />
        <DesignScene active={active} />
        <BuildScene active={active} />
        <ReviewScene active={active} />
        <ShipScene active={active} />
      </div>
    </div>
  );
}
