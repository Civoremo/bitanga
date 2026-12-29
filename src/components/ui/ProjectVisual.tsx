import type { CSSProperties } from "react";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** Up to three initials for the decorative visual, e.g. "A3C". */
export function initials(title: string): string {
  return title
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

type Props = {
  project: Pick<Project, "title" | "gradient">;
  /** `hero`: 16:10 panel on the detail page. `card`: fills its frame. */
  size?: "hero" | "card";
  className?: string;
};

/**
 * Decorative project visual: the project's gradient under a blueprint grid,
 * corner screws and the project's initials. Static and `aria-hidden`; the
 * surrounding text names the project.
 */
export function ProjectVisual({ project, size = "hero", className }: Props) {
  const style = {
    "--from": project.gradient[0],
    "--to": project.gradient[1],
  } as CSSProperties;

  return (
    <div
      className={cn(
        "project-visual",
        size === "card" && "project-visual-card",
        className
      )}
      style={style}
      aria-hidden="true"
    >
      <span className="project-visual-initials">{initials(project.title)}</span>
    </div>
  );
}
