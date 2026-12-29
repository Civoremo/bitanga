import type { Metadata } from "next";
import { PageHead, countWord } from "@/components/ui/PageHead";
import { ProjectRegister } from "@/components/ui/ProjectRegister";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected projects from Bitanga — real-time 3D, data visualization, immersive brand sites, and production web applications.",
};

function registerCaption() {
  const years = projects.map((p) => p.year);
  const first = Math.min(...years);
  const last = Math.max(...years);
  const range = first === last ? String(first) : `${first}–${last}`;
  const noun = projects.length === 1 ? "project" : "projects";
  return `${countWord(projects.length)} ${noun} · ${range}`;
}

export default function PortfolioPage() {
  return (
    <>
      <PageHead
        tag="Register"
        caption={registerCaption()}
        title="Work"
        grid={false}
        intro="Selected projects from Bitanga — real-time 3D, data visualization, immersive brand sites, and production web applications."
      />
      <section className="page-body" aria-label="Project register">
        <ProjectRegister projects={projects} />
      </section>
    </>
  );
}
