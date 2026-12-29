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
 * Decorative project visual: a solid dark panel (the same in both themes)
 * with corner screws, light initials and a thin accent stripe along the top
 * edge in the project's first colour (`--accent`). The stripe carries no
 * text. Static and `aria-hidden`; the surrounding text names the project.
 */
export function ProjectVisual({ project, size = "hero", className }: Props) {
  const style = { "--accent": project.gradient[0] } as CSSProperties;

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
