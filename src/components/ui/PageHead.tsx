import type { ReactNode } from "react";

const WORDS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

/** Spell small counts for captions ("Six projects"); larger ones stay digits. */
export function countWord(count: number): string {
  return WORDS[count] ?? String(count);
}

type PageHeadProps = {
  /** Short label shown in the bordered tag, e.g. "Register". */
  tag: string;
  /** Caption after the tag, e.g. "Six projects · 2022–2025". */
  caption: string;
  title: string;
  intro?: string;
  /** Rendered first, above the eyebrow row (e.g. a breadcrumb `<nav>`). */
  breadcrumb?: ReactNode;
  /** Rendered after the intro (e.g. a call-to-action link). */
  children?: ReactNode;
};

/**
 * Blueprint page head shared by Work, Services, project detail and 404.
 * Styling lives in `globals.css` (`.page-*` classes).
 */
export function PageHead({
  tag,
  caption,
  title,
  intro,
  breadcrumb,
  children,
}: PageHeadProps) {
  return (
    <section className="page-head blueprint">
      <div className="page-head-inner">
        {breadcrumb}
        <p className="page-eyebrow">
          <span className="tag">{tag}</span>
          <span>{caption}</span>
        </p>
        <h1 className="page-title">{title}</h1>
        {intro && <p className="page-intro">{intro}</p>}
        {children && <div className="page-actions">{children}</div>}
      </div>
    </section>
  );
}
