"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  projectCategories,
  projectCode,
  type Project,
  type ProjectCategory,
} from "@/lib/projects";
import { cn } from "@/lib/utils";

type Filter = "All" | ProjectCategory;

const FILTERS: readonly Filter[] = ["All", ...projectCategories];

/**
 * Work register: a steel category filter (native radios in a fieldset) and
 * a project table. The plate reuses the ThemeSelector's `.theme-*` CSS;
 * the `.filter` modifier widens the cells for five positions.
 */
export function ProjectRegister({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  // Slide the thumb only after a user choice, not on first paint.
  const [animate, setAnimate] = useState(false);
  const name = useId();

  // Keep each project's register number from its position in the full list.
  const rows = projects
    .map((project, index) => ({ project, code: projectCode(index) }))
    .filter(({ project }) => filter === "All" || project.category === filter);

  const selectedIndex = FILTERS.indexOf(filter);
  const countText = `${rows.length} ${rows.length === 1 ? "project" : "projects"}`;

  return (
    <>
      <fieldset className="filter">
        <legend className="filter-legend">Filter by category</legend>
        <div className="theme-plate">
          <span className="theme-rivet" aria-hidden="true" />
          <div
            className={cn("theme-track", animate && "can-animate")}
            data-index={selectedIndex}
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
                    onChange={() => {
                      setAnimate(true);
                      setFilter(option);
                    }}
                  />
                  <span className="theme-label">{option}</span>
                </label>
              );
            })}
          </div>
          <span className="theme-rivet" aria-hidden="true" />
        </div>
        <p className="filter-count" aria-live="polite">
          {countText}
        </p>
      </fieldset>

      <div
        className="register-scroll"
        role="region"
        aria-label="Projects"
        tabIndex={0}
      >
        <table className="reg register-table">
          <caption className="sr-only">
            {filter === "All" ? "Projects" : `Projects: ${filter} only`}
          </caption>
          <thead>
            <tr>
              <th scope="col" style={{ width: "9%" }}>
                No.
              </th>
              <th scope="col" style={{ width: "41%" }}>
                Project
              </th>
              <th scope="col" style={{ width: "14%" }}>
                Client
              </th>
              <th scope="col" style={{ width: "7%" }}>
                Year
              </th>
              <th scope="col" style={{ width: "12%" }}>
                Category
              </th>
              <th scope="col" style={{ width: "17%" }}>
                Stack
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ project, code }) => (
              <tr key={project.slug}>
                <td className="register-no">{code}</td>
                <th scope="row" className="register-project">
                  <div className="register-project-inner">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="register-link"
                    >
                      {project.title}
                    </Link>
                    <span className="register-summary">{project.summary}</span>
                  </div>
                </th>
                <td className="register-client">{project.client}</td>
                <td className="register-year">{project.year}</td>
                <td>
                  <span className="tag">{project.category}</span>
                </td>
                <td className="register-stack">{project.tags.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
