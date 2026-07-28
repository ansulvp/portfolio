import SectionShell from "@/components/layout/SectionShell";
import MarginNote from "@/components/ui/MarginNote";
import DirectorsStatement from "@/components/personal/DirectorsStatement";
import FilmLog from "@/components/personal/FilmLog";
import InterestCard from "@/components/personal/InterestCard";
import { filmLog, interestCards } from "@/data/personal";
import ContinuedPage from "./ContinuedPage";

/** How many features fit on the opening leaf before the listing has to break. */
const FIRST_LEAF = 3;

/**
 * REEL 04, leaf one. Opens the cream run and prints the first three features.
 */
export function OffScreenOpenerPage() {
  return (
    <SectionShell
      id="personal"
      reel="REEL 04"
      kicker="OFF SCREEN"
      headline="RECURRING MOTIFS"
      tone="light"
      headerExtra={
        <p className="mt-3 max-w-[54ch] font-sans text-[0.8rem] leading-snug text-ink/70 @xl:mt-4 @xl:text-base @xl:leading-relaxed">
          The part that is not a resume: what I watch, and what I keep circling back
          to when nobody is grading it.
        </p>
      }
    >
      <FilmLog entries={filmLog.slice(0, FIRST_LEAF)} />
    </SectionShell>
  );
}

/** REEL 04, leaf two. The rest of the rotation, plus its margin note. */
export function OffScreenFilmsPage() {
  return (
    <ContinuedPage
      id="personal-2"
      reel="REEL 04, CONT'D"
      title="Now Showing, the rest"
      tone="light"
    >
      <div className="relative @2xl:pr-48">
        <FilmLog
          entries={filmLog.slice(FIRST_LEAF)}
          startIndex={FIRST_LEAF}
          continued
        />
        <MarginNote
          tone="light"
          rotate={-4}
          className="mt-5 block max-w-[22ch] @2xl:absolute @2xl:top-4 @2xl:right-0 @2xl:mt-0 @2xl:w-40"
        >
          argue with me about these
        </MarginNote>
      </div>
    </ContinuedPage>
  );
}

/**
 * REEL 04, leaf three. The scrapbook grid. Cards stay direct siblings so the
 * tape strip keeps alternating corners via nth-child(even) in globals.css.
 */
export function MotifsPage() {
  return (
    <ContinuedPage
      id="motifs"
      reel="REEL 04, CONT'D"
      title="What Keeps Showing Up"
      tone="light"
    >
      <p className="mb-3 font-sans text-[0.65rem] font-bold tracking-[0.2em] text-ink/70 uppercase">
        {`${interestCards.length}, taped to the wall`}
      </p>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 @xl:gap-x-8 @xl:gap-y-8">
        {interestCards.map((card, index) => (
          <InterestCard
            key={card.id}
            card={card}
            className={index % 2 === 1 ? "@xl:mt-6" : undefined}
          />
        ))}
      </div>
    </ContinuedPage>
  );
}

/** REEL 04, leaf four. The statement, and the last note in the cream run. */
export function StatementPage() {
  return (
    <ContinuedPage
      id="statement"
      reel="REEL 04, CONT'D"
      title="Director's Statement"
      tone="light"
    >
      <div className="relative @2xl:pr-48">
        <DirectorsStatement showHeading={false} />
        <MarginNote
          tone="light"
          rotate={3}
          className="mt-5 block max-w-[22ch] @2xl:absolute @2xl:top-24 @2xl:right-0 @2xl:mt-0 @2xl:w-40"
        >
          the 7 year plan, roughly
        </MarginNote>
      </div>
    </ContinuedPage>
  );
}
