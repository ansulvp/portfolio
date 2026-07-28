import Hero from '@/components/hero/Hero';
import ProjectsSection from '@/components/projects/ProjectsSection';
import ExperienceSection from '@/components/experience/ExperienceSection';
import PersonalSection from '@/components/personal/PersonalSection';
import MinigameSection from '@/components/minigame/MinigameSection';

export default function Home() {
  return (
    <>
      <Hero />
      <ProjectsSection />
      <ExperienceSection />
      <PersonalSection />
      <MinigameSection />
    </>
  );
}
