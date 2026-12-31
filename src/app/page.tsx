import { HomeHero } from "@/components/home/HomeHero";
import { StackTicker } from "@/components/home/StackTicker";
import { Manifesto } from "@/components/home/Manifesto";
import { StorySection } from "@/components/home/StorySection";
import { TeamSection } from "@/components/home/TeamSection";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <StackTicker />
      <Manifesto />
      <StorySection />
      <TeamSection />
    </>
  );
}
