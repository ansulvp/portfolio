import { Analytics } from "@vercel/analytics/react";
import Book from "@/components/book/Book";
import ContentsPage from "@/components/book/pages/ContentsPage";
import FilmographyPage from "@/components/book/pages/FilmographyPage";
import {
  MotifsPage,
  OffScreenFilmsPage,
  OffScreenOpenerPage,
  StatementPage,
} from "@/components/book/pages/OffScreenPages";
import ExperienceSection from "@/components/experience/ExperienceSection";
import Hero from "@/components/hero/Hero";
import Footer from "@/components/layout/Footer";
import MinigameSection from "@/components/minigame/MinigameSection";
import { projects } from "@/data/projects";

/** How many one-sheets are printed on each filmography leaf. */
const POSTERS_PER_LEAF = 2;

/**
 * The bound running order, one entry per leaf, in the same sequence as
 * BOOK_PAGES. The site does not scroll: you turn pages through it.
 *
 * Sections that fit a single leaf are reused exactly as they were built. The
 * filmography and the Off Screen run are split across leaves instead, because
 * a page that overflows gets divided rather than given a scrollbar.
 */
export default function Home() {
  const pages = [
    <Hero key="hero" />,
    <ContentsPage key="contents" />,
    <FilmographyPage
      key="projects"
      id="projects"
      items={projects.slice(0, POSTERS_PER_LEAF)}
      offset={0}
    />,
    <FilmographyPage
      key="projects-2"
      id="projects-2"
      items={projects.slice(POSTERS_PER_LEAF)}
      offset={POSTERS_PER_LEAF}
      continued
    />,
    <ExperienceSection key="experience" />,
    <OffScreenOpenerPage key="personal" />,
    <OffScreenFilmsPage key="personal-2" />,
    <MotifsPage key="motifs" />,
    <StatementPage key="statement" />,
    <MinigameSection key="minigame" />,
    <Footer key="credits" />,
  ];

  return (
    <>
      <Book pages={pages} />
      <Analytics />
    </>
  );
}
