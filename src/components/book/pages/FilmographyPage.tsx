"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Annotation from "@/components/ui/Annotation";
import Headline from "@/components/ui/Headline";
import Kicker from "@/components/ui/Kicker";
import MarginNote from "@/components/ui/MarginNote";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectModal from "@/components/projects/ProjectModal";
import type { Project } from "@/data/projects";
import { staggerContainer } from "@/lib/motion";

interface FilmographyPageProps {
  /** Anchor id for this leaf: "projects" on the first, "projects-2" after. */
  id: string;
  /** The two projects printed on this leaf. */
  items: Project[];
  /** Index of the first project, so the "No. 03" slugs keep counting. */
  offset: number;
  /** Second leaf of the run, which takes the cont'd kicker. */
  continued?: boolean;
}

/**
 * REEL 02, printed across two leaves at two posters each. Owns the open
 * project, so the frame is rebuilt here rather than taken from SectionShell,
 * which is a server component.
 *
 * Each leaf keeps its own modal. Only one leaf is ever face up, so only one
 * modal can ever be open, and scoping it this way keeps the pages independent.
 */
export default function FilmographyPage({
  id,
  items,
  offset,
  continued = false,
}: FilmographyPageProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const reduced = useReducedMotion();

  const handleOpen = useCallback((project: Project) => {
    setSelectedProject(project);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const headingId = `${id}-headline`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="relative flex h-full flex-col justify-center bg-ink px-5 pt-5 pb-6 @@2xl:px-8 @@2xl:pt-6 @@2xl:pb-7 @2xl:px-10"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-3 @@2xl:mb-5">
          <p className="mb-4 font-sans text-[0.7rem] font-bold tracking-[0.35em] text-fog uppercase @2xl:mb-6">
            REEL 02
          </p>

          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
            <div>
              <Kicker>{continued ? "THE FILMOGRAPHY, CONT'D" : "THE FILMOGRAPHY"}</Kicker>
              <Headline
                id={headingId}
                className="mt-3 max-w-4xl text-[clamp(1.35rem,7.2cqw,3rem)]"
              >
                {continued ? (
                  "AND THE REST"
                ) : (
                  <>
                    SELECTED{" "}
                    <Annotation
                      type="underline"
                      color="var(--projector)"
                      strokeWidth={3}
                      padding={4}
                      delay={500}
                      annotationId="selected-works-underline"
                    >
                      WORKS
                    </Annotation>
                  </>
                )}
              </Headline>
            </div>
            {continued ? null : (
              <MarginNote rotate={-4} className="mb-2">
                the short version
              </MarginNote>
            )}
          </div>
        </div>

        {/*
          The posters are sized by the shorter constraint. Width alone would
          give a 512px card on a 1280 wide screen, which at 3:4 is 683px tall
          and runs a leaf off the bottom. Capping the row at (page height x 1.5)
          makes height the limit on a wide screen and width the limit on a
          narrow one, so neither axis ever overflows and the aspect holds.
        */}
        <motion.div
          data-testid="projects-grid"
          className="mx-auto grid w-full max-w-[min(100%,calc((100cqh-9rem)*1.5))] grid-cols-2 gap-4 @@2xl:gap-7 @2xl:gap-10"
          variants={reduced ? undefined : staggerContainer}
          initial={reduced ? false : "hidden"}
          animate={reduced ? false : "visible"}
        >
          {items.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={offset + index}
              onOpen={handleOpen}
            />
          ))}
        </motion.div>

        <ProjectModal project={selectedProject} onClose={handleClose} />
      </div>
    </section>
  );
}
