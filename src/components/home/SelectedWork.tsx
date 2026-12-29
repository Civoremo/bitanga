"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  projectCategories,
  type Project,
  type ProjectCategory,
} from "@/lib/projects";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { cn } from "@/lib/utils";

type Filter = "All" | ProjectCategory;

const FILTERS: readonly Filter[] = ["All", ...projectCategories];

const VIEWER_ID = "work-viewer";

function number(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/**
 * "Selected work": a category filter, a list of project buttons and a
 * preview panel. Selection changes on click or Enter/Space only (no hover).
 */
export function SelectedWork({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState(0);
  const [filter, setFilter] = useState<Filter>("All");
  // Slide the filter thumb only after a user choice.
  const [animate, setAnimate] = useState(false);
  const name = useId();

  const visibleFor = (value: Filter) =>
    projects
      .map((project, index) => ({ project, index }))
      .filter(({ project }) => value === "All" || project.category === value);

  const visible = visibleFor(filter);
  const position = Math.max(
    0,
    visible.findIndex(({ index }) => index === selected)
  );
  const current = projects[selected] ?? projects[0];

  const chooseFilter = (value: Filter) => {
    setAnimate(true);
    setFilter(value);
    const next = visibleFor(value);
    if (next.length && !next.some(({ index }) => index === selected)) {
      setSelected(next[0].index);
    }
  };

  const step = (delta: number) => {
    if (!visible.length) return;
    const k = (position + delta + visible.length) % visible.length;
    setSelected(visible[k].index);
  };

  if (!current) return null;

  return (
    <section aria-labelledby="work-title" className="work">
      <div className="work-inner">
        <div className="work-head">
          <div className="work-head-copy">
            <span className="work-eyebrow">Selected work</span>
            <h2 id="work-title" className="work-title">
              Projects that blend craft and engineering
            </h2>
          </div>

          <fieldset className="work-filter">
            <legend className="sr-only">Filter projects by category</legend>
            <div className="theme-plate">
              <span className="theme-rivet" aria-hidden="true" />
              <div
                className={cn("theme-track", animate && "can-animate")}
                data-index={FILTERS.indexOf(filter)}
              >
                <div className="theme-thumb" aria-hidden="true">
                  <span className="theme-lamp" />
                </div>
                {FILTERS.map((option) => {
                  const checked = option === filter;
                  return (
                    <label
                      key={option}
                      className={cn("theme-opt", checked && "is-on")}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name={name}
                        value={option}
                        checked={checked}
                        onChange={() => chooseFilter(option)}
                      />
                      <span className="theme-label">{option}</span>
                    </label>
                  );
                })}
              </div>
              <span className="theme-rivet" aria-hidden="true" />
            </div>
          </fieldset>
        </div>

        <div className="work-body">
          <div className="work-list">
            <p className="work-caption">Select a project to preview it</p>
            <ol aria-label="Projects" className="work-rows">
              {visible.map(({ project, index }) => {
                const on = index === selected;
                return (
                  <li key={project.slug}>
                    <button
                      type="button"
                      className={cn("wrow", on && "is-on")}
                      aria-pressed={on}
                      aria-controls={VIEWER_ID}
                      onClick={() => setSelected(index)}
                    >
                      <span className="wrow-mark" aria-hidden="true" />
                      <span className="wrow-no">{number(index)}</span>
                      <span className="wrow-main">
                        <span className="wrow-title">{project.title}</span>
                        <span className="wrow-meta">
                          {project.client} · {project.year}
                        </span>
                      </span>
                      <span className="tag wtag">{project.category}</span>
                      <span className="wrow-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div id={VIEWER_ID} className="wview">
            <div className="wview-bar">
              <span>
                Case {number(selected)} · {current.title}
              </span>
              <span>
                {current.category} · {current.year}
              </span>
            </div>
            <div className="wart">
              <ProjectVisual
                key={current.slug}
                project={current}
                size="card"
                className="wart-visual"
              />
            </div>
            <div className="wview-body">
              <p className="wview-summary" aria-live="polite">
                {current.summary}
              </p>
              <ul className="wview-tags">
                {current.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className="wview-foot">
                <Link href={`/portfolio/${current.slug}`} className="wview-link">
                  Read the case study
                  <span className="sr-only">: {current.title}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <div className="wview-pager">
                  <button
                    type="button"
                    className="wview-step"
                    aria-label="Previous project"
                    onClick={() => step(-1)}
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <span className="wview-pos">
                    {position + 1} / {visible.length}
                  </span>
                  <button
                    type="button"
                    className="wview-step"
                    aria-label="Next project"
                    onClick={() => step(1)}
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
