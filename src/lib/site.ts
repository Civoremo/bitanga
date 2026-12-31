/** Global site metadata and navigation, kept in one place for reuse. */
export const site = {
  name: "Bitanga",
  legalName: "Bitanga Studio LLC",
  tagline: "Software engineering studio",
  description:
    "We spec, design and build software your team can run with. Every project starts as a written spec, is designed and tested against it, and ships with the docs and checks your team needs to keep going after launch.",
  url: "https://bitanga.studio",
  social: {
    github: [
      {
        label: "GitHub (Civoremo)",
        href: "https://github.com/Civoremo/",
      },
      {
        label: "GitHub (aerosticks)",
        href: "https://github.com/aerosticks",
      },
    ],
    linkedin: "https://www.linkedin.com/in/civoremo/",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
};

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
];
