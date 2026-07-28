import { Download } from "lucide-react";
import ActsTimeline from "@/components/experience/ActsTimeline";
import SectionShell from "@/components/layout/SectionShell";
import Button from "@/components/ui/Button";
import MarginNote from "@/components/ui/MarginNote";

/**
 * REEL 03. Work history told as three acts, with the resume filed as the
 * full script. Server component: the timeline underneath owns the state.
 */
export default function ExperienceSection() {
  return (
    <SectionShell
      id="experience"
      reel="REEL 03"
      kicker="THREE ACTS SO FAR"
      headline="THE STORY IN PROGRESS"
      tone="dark"
      headerExtra={
        <div className="mt-3 max-w-[62ch] @2xl:mt-5">
          <p className="font-sans text-[0.8rem] leading-snug text-fog @2xl:text-base">
            Open an act to read the scene work. Nothing here is finished, which is
            roughly the point.
          </p>
          <MarginNote rotate={-3} className="mt-2 hidden @2xl:mt-3 @2xl:inline-block">
            act three is the fun part
          </MarginNote>
        </div>
      }
    >
      <ActsTimeline />

      <div className="mt-3 @2xl:mt-8">
        {/* Hand drawn rule: wavelengths and amplitudes are hand set and uneven,
            with one nearly flat stretch, so it does not read as a repeated unit. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 14"
          fill="none"
          className="hidden h-[14px] w-full max-w-lg text-fog/70 @2xl:block"
        >
          <path
            d="M5 8C34 3 61 11 79 9C104 6 129 13 158 6C181 1 199 10 231 8C262 6 288 12 318 5C349 1 377 9 415 7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        <div className="mt-3 flex flex-col items-start gap-3 @md:flex-row @md:items-center @md:gap-6 @2xl:mt-6">
          <Button href="/resume.pdf" download variant="secondary" tone="dark">
            <Download aria-hidden="true" className="h-4 w-4" />
            Full script (PDF)
          </Button>
          <p className="hidden max-w-[42ch] font-sans text-sm leading-relaxed text-fog @2xl:block">
            One page, same three acts, fewer adjectives.
          </p>
        </div>
      </div>
    </SectionShell>
  );
}
