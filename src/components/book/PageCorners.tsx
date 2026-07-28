"use client";

import { cn } from "@/lib/utils";
import { useBook } from "./BookContext";

interface PageCornersProps {
  /** The book is open at its first spread, so there is nothing to turn back. */
  atStart: boolean;
  /** Open at the last, so there is nothing left to turn forward. */
  atEnd: boolean;
  /** Stock the open spread is printed on, so the dog-ear reads against it. */
  tone: "dark" | "light";
}

/**
 * The corner hotzones, and the physical affordance for a turn: real buttons
 * with real labels and a dog-ear that lifts on hover.
 *
 * They sit inside the book rather than against the window, so the one on the
 * right is the outer corner of the right hand page, which is the corner you
 * would actually pinch. Pointer widths only: on a touch screen the same
 * navigation is a swipe, and a dead strip down each edge would swallow taps
 * meant for a poster or a puzzle tile.
 */
export default function PageCorners({ atStart, atEnd, tone }: PageCornersProps) {
  const book = useBook();
  if (!book) return null;

  const dogEar = tone === "dark" ? "border-t-screen/25" : "border-t-ink/25";

  return (
    <>
      {atStart ? null : (
        <button
          type="button"
          onClick={book.previous}
          aria-label="Turn back one page"
          className={cn(
            "corner-previous group absolute inset-y-0 left-0 z-20 hidden w-14 lg:block",
            "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--projector)]",
          )}
        >
          {/* Dog-ear: a flat folded triangle lifting off the outer corner. */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 left-0 h-0 w-0 opacity-0 transition-opacity duration-200",
              "border-t-[26px] border-r-[26px] border-r-transparent",
              "group-hover:opacity-100 group-focus-visible:opacity-100",
              dogEar,
            )}
          />
        </button>
      )}

      {atEnd ? null : (
        <button
          type="button"
          onClick={book.next}
          aria-label="Turn to the next page"
          className={cn(
            "corner-next group absolute inset-y-0 right-0 z-20 hidden w-14 lg:block",
            "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--projector)]",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-0 bottom-0 h-0 w-0 opacity-0 transition-opacity duration-200",
              "border-t-[26px] border-l-[26px] border-l-transparent",
              "group-hover:opacity-100 group-focus-visible:opacity-100",
              dogEar,
            )}
          />
        </button>
      )}
    </>
  );
}
