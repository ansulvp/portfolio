import { filmLog, type FilmEntry } from "@/data/personal";
import { cn } from "@/lib/utils";

type ReelState = "full" | "half" | "empty";

const MAX_RATING = 5;

interface FilmLogProps {
  /** Entries printed on this leaf. Defaults to the whole rotation. */
  entries?: FilmEntry[];
  /** Number the first row continues from, so 04 follows 03 across the turn. */
  startIndex?: number;
  /**
   * The first leaf carries the heading and the test hook. The continuation
   * leaf carries neither, so [data-testid="film-log"] stays unique in the DOM.
   */
  continued?: boolean;
}

/**
 * Decides how much of reel `index` (0-based) a rating fills.
 * A 4.5 rating gives four "full" reels, one "half", then "empty".
 */
function reelState(index: number, rating: number): ReelState {
  if (index + 1 <= rating) return "full";
  if (index + 0.5 <= rating) return "half";
  return "empty";
}

/**
 * A film reel seen face on: rim, hub, three spoke holes. The half state clips
 * the fill to the left of the 24 unit viewBox so a 4.5 reads as four and a half.
 */
function Reel({ state }: { state: ReelState }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      aria-hidden="true"
      focusable="false"
      className="block shrink-0"
    >
      <circle
        cx="12"
        cy="12"
        r="10.2"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.2"
        opacity={state === "empty" ? 0.35 : 0.3}
      />
      {state !== "empty" ? (
        <g clipPath={state === "half" ? "url(#film-reel-half)" : undefined}>
          <circle cx="12" cy="12" r="10.2" fill="var(--velvet)" />
          <circle cx="12" cy="12" r="2.7" fill="var(--screen)" />
          <circle cx="12" cy="5.4" r="1.8" fill="var(--screen)" />
          <circle cx="17.7" cy="14.7" r="1.8" fill="var(--screen)" />
          <circle cx="6.3" cy="14.7" r="1.8" fill="var(--screen)" />
        </g>
      ) : null}
    </svg>
  );
}

function Rating({ rating }: { rating: number }) {
  return (
    <p className="flex items-center gap-[3px]">
      <span aria-hidden="true" className="flex items-center gap-[3px]">
        {Array.from({ length: MAX_RATING }, (_, index) => (
          <Reel key={index} state={reelState(index, rating)} />
        ))}
      </span>
      <span className="sr-only">{`Rated ${rating} out of ${MAX_RATING}`}</span>
    </p>
  );
}

/**
 * The repertory listing, kept the way a cinema keeps its program board. Row
 * density is set for a fixed height leaf: nothing here scrolls, so the rotation
 * is printed across two pages instead.
 */
export default function FilmLog({
  entries = filmLog,
  startIndex = 0,
  continued = false,
}: FilmLogProps) {
  return (
    <div
      className={continued ? "relative" : cn("film-log", "relative")}
      data-testid={continued ? undefined : "film-log"}
    >
      {/* One shared clip path, referenced by every half filled reel above. */}
      <svg aria-hidden="true" focusable="false" className="absolute h-0 w-0 overflow-hidden">
        <defs>
          <clipPath id="film-reel-half">
            <rect x="0" y="0" width="12" height="24" />
          </clipPath>
        </defs>
      </svg>

      {continued ? null : (
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1 border-b-2 border-ink pb-2">
          <h3 className="font-serif text-[clamp(1.05rem,4.2cqw,1.6rem)] font-semibold leading-none text-ink">
            Now Showing
          </h3>
          <p className="font-sans text-[0.65rem] font-bold tracking-[0.2em] text-ink/70 uppercase">
            {`${filmLog.length} on rotation, rated in reels`}
          </p>
        </div>
      )}

      <ol>
        {entries.map((film, index) => (
          <li
            key={film.title}
            className="border-b border-ink/15 py-2 last:border-b-0 @xl:py-4"
          >
            <div className="flex flex-col gap-1.5 @@2xl:flex-row @@2xl:items-baseline @@2xl:justify-between @@2xl:gap-6">
              <div className="min-w-0">
                <h4 className="font-serif text-lg leading-tight font-semibold text-ink @xl:text-2xl">
                  <span
                    aria-hidden="true"
                    className="mr-2.5 align-middle font-sans text-[0.65rem] font-bold tracking-[0.2em] text-velvet"
                  >
                    {String(startIndex + index + 1).padStart(2, "0")}
                  </span>
                  {film.title}
                </h4>
                <p className="mt-1 font-sans text-[0.62rem] font-semibold tracking-[0.18em] text-ink/70 uppercase @xl:text-[0.68rem]">
                  Directed by {film.director}
                  <span aria-hidden="true" className="mx-2 text-ink/40">
                    /
                  </span>
                  {film.year}
                </p>
              </div>
              <div className="shrink-0 @xl:pt-1">
                <Rating rating={film.rating} />
              </div>
            </div>
            <p className="mt-1 max-w-[65ch] font-sans text-[0.76rem] leading-snug text-ink/70 @xl:mt-2.5 @xl:text-[0.95rem] @xl:leading-relaxed">
              {film.hotTake}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
