import { HomeHero } from "@/components/home/HomeHero";
import { StackTicker } from "@/components/home/StackTicker";
import { Manifesto } from "@/components/home/Manifesto";
import { StorySection } from "@/components/home/StorySection";
import { SelectedWork } from "@/components/home/SelectedWork";
import { TeamSection } from "@/components/home/TeamSection";
import { projects } from "@/lib/projects";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <StackTicker />
      <Manifesto />
      <StorySection />
      <SelectedWork projects={projects} />
      <TeamSection />
    </>
  );
}
