"use client";

import { motion, useReducedMotion } from "framer-motion";
import Tag from "@/components/ui/Tag";
import type { Project } from "@/data/projects";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  /** Zero based position, printed as the one-sheet slug "No. 01". */
  index: number;
  onOpen: (project: Project) => void;
}

/** Sprocket holes running down the left edge of the poster. */
const SPROCKETS = Array.from({ length: 9 }, (_, i) => i);

/**
 * A project rendered as a film one-sheet. The whole card is a button so the
 * poster is operable by pointer and keyboard alike. All children are phrasing
 * content, which keeps the button markup valid.
 */
export default function ProjectCard({ project, index, onOpen }: ProjectCardProps) {
  const reduced = useReducedMotion();

  // fadeUp carries its own transition, which would outrank a transition prop,
  // so under reduced motion the variants are dropped entirely instead.
  return (
    <motion.div
      // Its own container, not the page's. A one-sheet is now roughly a quarter
      // of the window wide, and every viewport keyed step it used to take set
      // poster type for a card four times the size of the one being printed.
      className="@container"
      variants={reduced ? undefined : fadeUp}
      initial={reduced ? false : undefined}
    >
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`Open details for ${project.title}`}
        data-testid="project-card"
        className={cn(
          "project-card group relative flex aspect-[3/4] w-full cursor-pointer flex-col justify-between",
          "overflow-hidden border border-fog/30 bg-screen/5 text-left",
          "p-[4.5cqw] pl-[13cqw]",
          "transition-[border-color,background-color,transform] duration-200",
          "hover:-translate-y-1 hover:border-projector hover:bg-screen/10",
          "focus-visible:-translate-y-1 focus-visible:border-projector",
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 flex w-[8.5cqw] flex-col items-center justify-evenly border-r border-fog/20 py-[4cqw]"
        >
          {SPROCKETS.map((sprocket) => (
            <span
              key={sprocket}
              className="block h-[3.4cqw] w-[2.2cqw] rounded-[2px] bg-screen/10 transition-colors duration-200 group-hover:bg-projector/30"
            />
          ))}
        </span>

        <span className="relative flex items-center justify-between gap-2">
          <span className="font-sans text-[clamp(0.48rem,2.5cqw,0.7rem)] font-bold tracking-[0.2em] text-projector uppercase">
            {project.year}
          </span>
          <span className="font-sans text-[clamp(0.48rem,2.5cqw,0.7rem)] font-bold tracking-[0.2em] text-fog uppercase">
            {`No. ${String(index + 1).padStart(2, "0")}`}
          </span>
        </span>

        <span className="relative mt-[4cqw] block">
          <span className="line-clamp-4 block font-serif text-[clamp(0.95rem,8.4cqw,2.25rem)] leading-[1.0] font-semibold tracking-[-0.02em] transition-colors duration-200 group-hover:text-projector group-focus-visible:text-projector">
            {project.title}
          </span>
          <span className="mt-[3cqw] line-clamp-3 max-w-[46ch] font-sans text-[clamp(0.62rem,3.4cqw,1rem)] leading-snug text-fog">
            {project.logline}
          </span>
        </span>

        <span className="relative mt-[4cqw] flex items-end justify-between gap-2 border-t border-fog/20 pt-[3.5cqw]">
          <span className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </span>
          {/* Hover affordance, so it is no loss on touch where there is no hover
              and no room for it beside the tags. */}
          <span className="hidden shrink-0 font-sans text-[0.65rem] font-bold tracking-[0.3em] text-projector uppercase opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 @xs:block">
            View
          </span>
        </span>
      </button>
    </motion.div>
  );
}
