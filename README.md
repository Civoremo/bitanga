# Bitanga

A software engineering studio site. Built with Next.js and TypeScript.

## Stack

- **Framework:** [Next.js](https://nextjs.org) (App Router) + React 19
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS with CSS-variable design tokens
- **Theming:** Light/dark/system via [next-themes](https://github.com/pacocoursey/next-themes)
- **Fonts:** `next/font` — Space Grotesk (display), Inter (sans), JetBrains Mono (mono)
- **Testing:** [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) (jsdom)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** Next.js 15.5 requires Node `^20.19`, `^22.13`, or `>=24`.

## Scripts

| Script                  | Description                          |
| ----------------------- | ------------------------------------ |
| `npm run dev`           | Start the dev server                 |
| `npm run build`         | Production build                     |
| `npm start`             | Serve the production build           |
| `npm run lint`          | Lint with ESLint                     |
| `npm run typecheck`     | Type-check with `tsc`                |
| `npm test`              | Run the test suite once              |
| `npm run test:watch`    | Run tests in watch mode              |
| `npm run test:coverage` | Run tests with a coverage report     |

## Structure

```
src/
  app/                 # App Router routes
    layout.tsx         # Root layout: fonts, theme provider, nav, footer
    page.tsx           # Home
    services/          # Services offered page
    robots.ts          # robots.txt
    sitemap.ts         # sitemap.xml
    globals.css        # Theme tokens + base styles
  components/
    ui/                # Navbar, Footer, theme toggle, primitives
  hooks/               # Reusable client hooks (e.g. prefers-reduced-motion)
  lib/                 # Services, site config, fonts, utils
```

## Notes

- Motion respects `prefers-reduced-motion`.
- Design tokens live as HSL CSS variables in `globals.css` and are consumed by
  Tailwind, so theming stays centralized.
- Former `/portfolio` URLs redirect to the home page.
