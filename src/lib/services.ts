export type Service = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
};

/** Services offered by the studio. */
export const services: Service[] = [
  {
    slug: "interactive-3d",
    title: "Interactive 3D & WebGL",
    tagline: "Real-time experiences in the browser",
    description:
      "Product configurators, immersive brand sites, and data-driven 3D — built with Three.js and React Three Fiber, tuned for performance on every device.",
    deliverables: [
      "Real-time 3D scenes & configurators",
      "Custom GLSL shaders & post-processing",
      "Performance budgets & 60fps tuning",
      "WebXR / AR explorations",
    ],
  },
  {
    slug: "web-engineering",
    title: "Web Engineering",
    tagline: "Fast, accessible, production-grade apps",
    description:
      "Full-stack applications built on Next.js and TypeScript with a focus on accessibility, SEO, and maintainability — from prototype to scale.",
    deliverables: [
      "Next.js & TypeScript applications",
      "Design systems & component libraries",
      "API design & integrations",
      "Testing, CI/CD, and observability",
    ],
  },
  {
    slug: "creative-direction",
    title: "Creative Direction",
    tagline: "Design that moves",
    description:
      "Art direction, motion design, and interaction design that give brands a distinctive, memorable presence without sacrificing usability.",
    deliverables: [
      "Art direction & visual identity",
      "Motion & interaction design",
      "Prototyping & concept development",
      "Design systems & tokens",
    ],
  },
  {
    slug: "technical-solutions",
    title: "Technical Solutions",
    tagline: "Hard problems, solved",
    description:
      "When off-the-shelf won't cut it, we architect bespoke solutions — from real-time data pipelines to custom rendering engines and tooling.",
    deliverables: [
      "Architecture & technical strategy",
      "Real-time & data-intensive systems",
      "Custom tooling & automation",
      "Audits & performance consulting",
    ],
  },
];

export type Layer = {
  name: string;
  title: string;
  items: string[];
};

/**
 * The four layers of the Home hero stack, bottom to top
 * (index 0 is the bottom slab).
 */
export const layers: Layer[] = [
  {
    name: "Delivery",
    title: "Tests, CI and gates",
    items: [
      "Testing, CI/CD, and observability",
      "Performance budgets & 60fps tuning",
      "Audits & performance consulting",
    ],
  },
  {
    name: "Data",
    title: "APIs, data and real-time sync",
    items: [
      "API design & integrations",
      "Real-time & data-intensive systems",
      "Custom tooling & automation",
    ],
  },
  {
    name: "Logic",
    title: "Application logic in TypeScript",
    items: [
      "Next.js & TypeScript applications",
      "Architecture & technical strategy",
      "Custom GLSL shaders & post-processing",
    ],
  },
  {
    name: "Interface",
    title: "Accessible interfaces and real-time 3D",
    items: [
      "Design systems & component libraries",
      "Real-time 3D scenes & configurators",
      "Motion & interaction design",
    ],
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export type ProcessStage = {
  step: string;
  title: string;
  description: string;
};

/** How the studio works: the four stages shown on the Services page. */
export const process: ProcessStage[] = [
  {
    step: "Stage 01",
    title: "Discover",
    description:
      "We dig into your goals, users, and constraints to define what success looks like and where the hard problems are.",
  },
  {
    step: "Stage 02",
    title: "Design",
    description:
      "We prototype interactions and visuals early — validating the experience and the tech before committing.",
  },
  {
    step: "Stage 03",
    title: "Build",
    description:
      "We engineer production-grade, tested, accessible software with performance budgets baked in from day one.",
  },
  {
    step: "Stage 04",
    title: "Launch & evolve",
    description:
      "We ship, measure, and iterate — with observability and documentation so your team can run with it.",
  },
];
