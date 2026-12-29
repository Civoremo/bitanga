import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui/PageHead";
import {
  adjacentProjects,
  getProject,
  projectCode,
  projects,
} from "@/lib/projects";

type Params = { slug: string };
type Props = { params: Promise<Params> };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.title, description: project.summary };
}

/** Up to three initials for the decorative visual, e.g. "A3C". */
function initials(title: string) {
  return title
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  const adjacent = adjacentProjects(slug);
  if (!project || !adjacent) notFound();

  const code = projectCode(projects.indexOf(project));
  const { previous, next } = adjacent;
  const visualStyle = {
    "--from": project.gradient[0],
    "--to": project.gradient[1],
  } as CSSProperties;

  return (
    <>
      <PageHead
        tag={code}
        caption={`${project.category} · ${project.year}`}
        title={project.title}
        intro={project.summary}
        breadcrumb={
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <ol>
              <li>
                <Link href="/portfolio">Work</Link>
                <span aria-hidden="true">/</span>
              </li>
              <li>
                <span aria-current="page">{project.title}</span>
              </li>
            </ol>
          </nav>
        }
      />

      <div className="page-body">
        <div className="detail-grid">
          <div className="detail-visual" style={visualStyle} aria-hidden="true">
            <span className="detail-initials">{initials(project.title)}</span>
          </div>

          <section className="sheet" aria-labelledby="spec-sheet-title">
            <h2 id="spec-sheet-title" className="sheet-title">
              Spec sheet
            </h2>
            <dl className="sheet-list">
              <div className="sheet-row">
                <dt>Client</dt>
                <dd>{project.client}</dd>
              </div>
              <div className="sheet-row">
                <dt>Year</dt>
                <dd className="mono">{project.year}</dd>
              </div>
              <div className="sheet-row">
                <dt>Category</dt>
                <dd>
                  <span className="tag">{project.category}</span>
                </dd>
              </div>
              <div className="sheet-row">
                <dt>Stack</dt>
                <dd>
                  <ul className="sheet-tags">
                    {project.tags.map((tag) => (
                      <li key={tag} className="tag">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <nav aria-label="More projects" className="pager">
          <Link href={`/portfolio/${previous.slug}`} className="pager-link">
            <span className="pager-label">Previous</span>
            <span className="pager-title">
              <span aria-hidden="true">← </span>
              {previous.title}
            </span>
          </Link>
          <Link
            href={`/portfolio/${next.slug}`}
            className="pager-link pager-link-next"
          >
            <span className="pager-label">Next</span>
            <span className="pager-title">
              {next.title}
              <span aria-hidden="true"> →</span>
            </span>
          </Link>
        </nav>
      </div>
    </>
  );
}
