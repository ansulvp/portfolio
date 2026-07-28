"use client";

import Kicker from "@/components/ui/Kicker";
import MarginNote from "@/components/ui/MarginNote";
import { useBook } from "../BookContext";
import { BOOK_PAGES } from "../bookModel";

/** Leaves worth listing. The contents page does not list itself. */
const ENTRIES = [
  { id: "hero", reel: "REEL 01", title: "Title Sequence" },
  { id: "projects", reel: "REEL 02", title: "The Filmography" },
  { id: "experience", reel: "REEL 03", title: "The Acts" },
  { id: "personal", reel: "REEL 04", title: "Off Screen" },
  { id: "minigame", reel: "REEL 05", title: "Intermission" },
  { id: "credits", reel: "", title: "End Credits" },
] as const;

/**
 * The contents page, which only exists because the site is bound now. Each line
 * is a real anchor so it still works with the hash alone, and the book
 * intercepts the click to turn instead of jump.
 */
export default function ContentsPage() {
  const book = useBook();

  return (
    <section
      id="contents"
      aria-labelledby="contents-headline"
      className="relative flex h-full flex-col justify-center bg-ink px-5 pt-5 pb-6 text-screen @@2xl:px-8 @@2xl:pt-6 @@2xl:pb-7 @2xl:px-10"
    >
      <div className="mx-auto w-full max-w-3xl">
        <p className="mb-4 font-sans text-[0.7rem] font-bold tracking-[0.35em] text-fog uppercase @2xl:mb-6">
          CONTENTS
        </p>
        <Kicker>ELEVEN PAGES, FIVE REELS</Kicker>
        <h2
          id="contents-headline"
          className="mt-3 font-serif text-[clamp(1.35rem,7.2cqw,3rem)] leading-[1.02] font-semibold tracking-[-0.02em]"
        >
          WHAT IS IN HERE
        </h2>

        <ol className="mt-7 border-t border-fog/25 @2xl:mt-10">
          {ENTRIES.map((entry) => {
            const page = BOOK_PAGES.findIndex((meta) => meta.id === entry.id);
            return (
              <li key={entry.id} className="border-b border-fog/25">
                <a
                  href={`#${entry.id}`}
                  className="group flex min-h-[44px] items-baseline gap-3 py-2 transition-colors duration-200 hover:text-projector @xl:gap-5 @xl:py-3"
                >
                  <span className="w-[4.5rem] shrink-0 font-sans text-[0.6rem] font-bold tracking-[0.2em] text-fog uppercase @xl:w-24 @xl:text-[0.7rem]">
                    {entry.reel}
                  </span>
                  <span className="min-w-0 flex-1 font-serif text-lg leading-tight font-semibold @xl:text-2xl">
                    {entry.title}
                  </span>
                  {/* Leader dots, the way a printed contents page runs the eye
                      across to the page number. */}
                  <span
                    aria-hidden="true"
                    className="mx-1 hidden h-px min-w-6 flex-1 self-center border-b border-dotted border-fog/50 @xl:block"
                  />
                  <span className="shrink-0 font-serif text-base text-fog transition-colors duration-200 group-hover:text-projector @xl:text-lg">
                    {`${page + 1}.`}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex items-center gap-3">
          <MarginNote rotate={-3}>skip to the game, I know</MarginNote>
          <svg viewBox="0 0 64 22" width="64" height="22" fill="none" aria-hidden="true">
            <path
              d="M3 8.5C13 5.5 24 12.5 35 10C43 8 50 13.5 58 11.5"
              stroke="var(--projector)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M58 11.5C54.5 9.5 51.5 7 49 4"
              stroke="var(--projector)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M58 11.5C53.5 13 50 15.5 47.5 18.5"
              stroke="var(--projector)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <button
            type="button"
            onClick={() => book?.goToId("minigame")}
            className="min-h-[44px] cursor-pointer font-sans text-[0.7rem] font-bold tracking-[0.2em] text-projector uppercase underline decoration-projector/40 underline-offset-4 transition-colors duration-200 hover:text-screen"
          >
            Intermission
          </button>
        </div>
      </div>
    </section>
  );
}
