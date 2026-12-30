/** Global site metadata and navigation, kept in one place for reuse. */
export const site = {
  name: "Bitanga",
  tagline: "Software engineering studio",
  description:
    "We spec, design and build software your team can run with. Every project starts as a written spec, is designed and tested against it, and ships with the docs and checks your team needs to keep going after launch.",
  url: "https://bitanga.studio",
  email: "hello@bitanga.studio",
  social: {
    github: "https://github.com/Civoremo/bitanga",
    x: "https://x.com/bitanga",
    linkedin: "https://www.linkedin.com/company/bitanga",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
};

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/portfolio" },
  { label: "Services", href: "/services" },
];
