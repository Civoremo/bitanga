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
    slug: "design",
    title: "Design",
    tagline: "Interfaces people can use",
    description:
      "Layout, interaction, and visual design for the product the spec describes, checked for contrast, keyboard use, and the states a real user hits.",
    deliverables: [
      "Interface design",
      "Design tokens",
      "Accessible states",
      "Prototype review",
    ],
  },
  {
    slug: "specs",
    title: "Specs",
    tagline: "Written scope before code",
    description:
      "Goals, behaviour, and acceptance checks written down so the build starts from an agreed spec instead of a guess.",
    deliverables: [
      "Feature specs",
      "Acceptance checks",
      "Open-question log",
      "Scope review",
    ],
  },
  {
    slug: "features",
    title: "Features",
    tagline: "Product work from spec to ship",
    description:
      "Implementation of agreed features with tests that map to the spec, so each change is reviewable and stays maintainable.",
    deliverables: [
      "Feature delivery",
      "Typed application code",
      "Tests per acceptance check",
      "Reviewable pull requests",
    ],
  },
  {
    slug: "ai-automation",
    title: "AI automation",
    tagline: "Useful automation with a human check",
    description:
      "Workflows that use models or scripts to save repeated work, with clear limits, logging, and a person still able to review the result.",
    deliverables: [
      "Workflow automation",
      "Model-assisted tools",
      "Guardrails and review steps",
      "Runbooks",
    ],
  },
  {
    slug: "deployments",
    title: "Deployments",
    tagline: "Releases a team can repeat",
    description:
      "Build, preview, and production deploys with the checks and notes needed to ship again without tribal knowledge.",
    deliverables: [
      "CI/CD pipelines",
      "Preview environments",
      "Release notes",
      "Rollback steps",
    ],
  },
  {
    slug: "security",
    title: "Security",
    tagline: "Safer defaults in the product",
    description:
      "Practical hardening for auth, secrets, headers, and dependencies, with findings written down instead of left in chat.",
    deliverables: [
      "Threat notes",
      "Secret handling",
      "Dependency review",
      "Header and auth checks",
    ],
  },
  {
    slug: "audits",
    title: "Audits",
    tagline: "An honest look at the current system",
    description:
      "A structured review of accessibility, security, performance, or code quality, with a ranked list of what to fix first.",
    deliverables: [
      "Accessibility audit",
      "Security audit",
      "Performance audit",
      "Prioritised findings",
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
    title: "Deployments, security and audits",
    items: ["Deployments", "Security", "Audits"],
  },
  {
    name: "Data",
    title: "Automation, integrations and tooling",
    items: ["AI automation", "Integrations", "Operational tooling"],
  },
  {
    name: "Logic",
    title: "Specs and features in typed code",
    items: ["Specs", "Features", "Typed application code"],
  },
  {
    name: "Interface",
    title: "Design that people can use",
    items: ["Design", "Accessible states", "Design tokens"],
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
