/** Copy for the Home page sections (ticker and team cards). */

/** Technologies shown in the Home stack ticker, in display order. */
export const stackItems: string[] = [
  "Next.js",
  "TypeScript",
  "React",
  "Three.js",
  "React Three Fiber",
  "GLSL",
  "D3",
  "Web Workers",
  "WebSockets",
  "Storybook",
  "Vitest",
  "Design tokens",
  "Accessibility",
  "Performance budgets",
];

export type TeamPoint = {
  label: string;
  title: string;
  body: string;
};

/** "What it does for your team" cards. */
export const teamPoints: TeamPoint[] = [
  {
    label: "Spec first",
    title: "Fewer surprises",
    body: "Scope and acceptance checks are agreed before the build starts, so everyone knows what \u201cdone\u201d means.",
  },
  {
    label: "Small pull requests",
    title: "Progress you can review",
    body: "Each change is tied to a spec and passes the same gates, so reviews stay short and focused.",
  },
  {
    label: "Gates on every change",
    title: "Quality you can see",
    body: "Test, accessibility and security reports ship with each release instead of living in someone\u2019s head.",
  },
  {
    label: "Everything in your repo",
    title: "Easy handover",
    body: "Specs, docs and tests stay with the code, so new people learn the system from its source.",
  },
];

/** "How we think" manifesto lines. */
export const manifestoLines: string[] = [
  "Every product is a system.",
  "Every system starts as a spec.",
  "Every change ships with proof.",
  "Your team keeps all of it.",
];
