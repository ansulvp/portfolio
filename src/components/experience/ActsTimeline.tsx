"use client";

import { useState } from "react";
import ActPanel from "@/components/experience/ActPanel";
import { experienceActs } from "@/data/experience";
import { cn } from "@/lib/utils";

/** Where the amber perforation ticks sit along each segment of the strip. */
const TICK_STOPS = [0.24, 0.42, 0.6, 0.78, 0.94] as const;

const nodeBase =
  "absolute left-[4px] top-[4px] h-3.5 w-3.5 rotate-45 border-2 border-projector transition-colors duration-200";

/** Film strip rail that runs down the left edge below the md breakpoint. */
function VerticalRail({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-6 @xl:hidden">
      <span className="absolute inset-y-0 left-[11px] w-px bg-fog/40" />
      {TICK_STOPS.map((stop) => (
        <span
          key={stop}
          style={{ top: `${stop * 100}%` }}
          className="absolute left-[6px] h-px w-[11px] bg-projector/45"
        />
      ))}
      <span className={cn(nodeBase, active ? "bg-projector" : "bg-ink")} />
    </span>
  );
}

/** Film strip rail that runs across the top of each column at md and up. */
function HorizontalRail({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="absolute inset-x-0 top-0 hidden h-6 @xl:block">
      <span className="absolute inset-x-0 top-[11px] h-px bg-fog/40" />
      {TICK_STOPS.map((stop) => (
        <span
          key={stop}
          style={{ left: `${stop * 100}%` }}
          className="absolute top-[6px] h-[11px] w-px bg-projector/45"
        />
      ))}
      <span className={cn(nodeBase, active ? "bg-projector" : "bg-ink")} />
    </span>
  );
}

/**
 * Three acts strung along a strip of film: horizontal at md and up, stacked
 * under a left hand rail on phones. One act stays open at a time.
 */
export default function ActsTimeline() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div
      className="timeline-container relative flex flex-col @xl:flex-row"
      data-testid="timeline"
    >
      <ol className="flex min-w-0 flex-1 list-none flex-col @xl:flex-row @xl:items-start">
        {experienceActs.map((act, index) => {
          const isOpen = openIndex === index;

          return (
            <li
              key={act.actNumber}
              className="relative min-w-0 flex-1 pb-4 pl-9 last:pb-0 @xl:pb-0 @xl:pl-0 @xl:pt-12 @xl:pr-6 @xl:last:pr-0"
            >
              <VerticalRail active={isOpen} />
              <HorizontalRail active={isOpen} />
              <ActPanel
                act={act}
                index={index}
                isOpen={isOpen}
                onToggle={() => setOpenIndex(isOpen ? null : index)}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
