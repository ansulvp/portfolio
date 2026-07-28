"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { Act } from "@/data/experience";
import { cn } from "@/lib/utils";

interface ActPanelProps {
  act: Act;
  /** Position in the timeline, used to build stable ids. */
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}

/**
 * One act of the timeline: a disclosure whose header carries the chapter slug
 * and whose body holds the bullets plus the takeaway line.
 */
export default function ActPanel({ act, index, isOpen, onToggle }: ActPanelProps) {
  const reduced = Boolean(useReducedMotion());
  const panelId = `act-panel-${index}`;
  const triggerId = `act-trigger-${index}`;

  return (
    <div
      className={cn(
        "min-w-0 border bg-ink transition-colors duration-200",
        isOpen ? "border-projector/70" : "border-fog/25 hover:border-fog/55",
      )}
    >
      <h3 className="m-0">
        <button
          type="button"
          id={triggerId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-[44px] w-full cursor-pointer items-start justify-between gap-4 px-4 py-2 text-left @xl:px-5 @xl:py-4"
        >
          <span className="min-w-0">
            {/* The act number and its title share a line on a narrow leaf.
                Stacked they cost about twenty vertical pixels a panel, which
                across three panels is the difference between the acts fitting
                on one page and needing a second. */}
            <span className="flex flex-wrap items-baseline gap-x-2.5 @xl:block">
              <span className="font-serif text-lg font-semibold leading-none tracking-tight text-projector @xl:block @xl:text-[1.75rem]">
                {act.actNumber}
              </span>
              <span className="min-w-0 break-words font-serif text-base leading-snug text-screen @xl:mt-2 @xl:block @xl:text-2xl">
                {act.actTitle}
              </span>
            </span>
            <span className="mt-1 block break-words font-sans text-[0.75rem] leading-snug text-fog @xl:mt-3 @xl:text-sm">
              {act.role}
            </span>
            <span className="mt-1 block break-words font-sans text-xs font-semibold uppercase tracking-[0.16em] text-fog">
              {act.period}
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "mt-1 h-5 w-5 shrink-0 text-projector transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          />
        </button>
      </h3>

      <div id={panelId} className="px-4 @xl:px-5">
        <AnimatePresence initial={false}>
          {isOpen ? (
            <motion.div
              key="act-body"
              initial={reduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.35, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="pb-4 @xl:pb-6">
                <ul className="space-y-2 border-t border-fog/20 pt-3 @xl:space-y-3 @xl:pt-5">
                  {act.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex gap-3 font-sans text-[0.82rem] leading-snug text-screen/85 @xl:text-[0.95rem] @xl:leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.6rem] h-[2px] w-3 shrink-0 bg-projector"
                      />
                      <span className="min-w-0">{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-l-2 border-velvet pl-4 @xl:mt-6">
                  <p className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.24em] text-projector">
                    WHAT THIS ACT SET UP
                  </p>
                  <p className="mt-1.5 break-words font-serif text-[0.95rem] italic leading-snug text-screen @xl:mt-2 @xl:text-lg">
                    {act.takeaway}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
