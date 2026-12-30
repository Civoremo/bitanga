/** Copy for the Home page sections (ticker, manifesto, story and team). */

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

export type StoryChapter = {
  /** Station label, e.g. "Spec". */
  short: string;
  title: string;
  body: string;
  /** "You get" deliverables. */
  gets: string[];
  /** Play button text for this stage. */
  playLabel: string;
  /** Status line once the stage has played. */
  doneMessage: string;
};

/** "Follow one feature from a spec to production" stages, in order. */
export const storyChapters: StoryChapter[] = [
  {
    short: "Spec",
    title: "Ideas become a written spec",
    body: "Before any code, we agree the goal, the behaviour and the acceptance checks in a short spec that lives in your repo. Open questions get answered up front, not in week six.",
    gets: ["spec.md in your repo", "Acceptance checks", "Open-questions log"],
    playLabel: "Write the spec",
    doneMessage: "Spec approved: 4 of 4 acceptance checks agreed.",
  },
  {
    short: "Design",
    title: "Design against the spec",
    body: "Wireframes turn into real components and tokens, checked for contrast and keyboard use while changes are still cheap.",
    gets: ["Component designs", "Design tokens", "Contrast and focus specs"],
    playLabel: "Lay out the design",
    doneMessage: "Design signed off: every state covered.",
  },
  {
    short: "Build",
    title: "Build it, test it",
    body: "Code is written from the approved spec, with tests that map one-to-one to its acceptance checks.",
    gets: ["Typed components", "Unit tests per check", "Live preview builds"],
    playLabel: "Run the tests",
    doneMessage: "Tests: 5 of 5 passing.",
  },
  {
    short: "Review",
    title: "Every change passes the gates",
    body: "Lint, types, tests, accessibility and security checks run on every pull request before a person reviews it against the spec.",
    gets: ["CI gates on every PR", "Accessibility report", "Security report"],
    playLabel: "Run the gates",
    doneMessage: "Gates: 6 of 6 checks passed. Approved.",
  },
  {
    short: "Ship",
    title: "Ship, and leave the team stronger",
    body: "Releases go out with the docs, tests and reports your team needs to own the product after we step back.",
    gets: ["Release notes", "Docs and runbook", "Handover session"],
    playLabel: "Deploy v1.0",
    doneMessage: "Release v1.0 is live and handed over.",
  },
];
