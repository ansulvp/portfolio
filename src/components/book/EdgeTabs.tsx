"use client";

import { cn } from "@/lib/utils";
import { useBook } from "./BookContext";
import { BOOK_TABS } from "./bookModel";

/**
 * Index tabs stuck to the outer edge, one per section, in section order. This
 * is what replaced scroll-spy: there is no scroll position to report any more,
 * so the book says where you are by which tab is pulled forward.
 *
 * Pointer widths only. On a narrow screen the tabs collapse into the nav bar,
 * which carries the same five destinations.
 */
export default function EdgeTabs() {
  const book = useBook();
  if (!book) return null;

  return (
    <div
      className="absolute top-1/2 right-0 z-40 hidden -translate-y-1/2 flex-col items-end gap-1 lg:flex"
      aria-label="Section tabs"
      role="group"
    >
      {BOOK_TABS.map((tab) => {
        const isActive = book.activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => book.goTo(tab.target)}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "cursor-pointer border border-r-0 py-3 pr-1 pl-1.5 transition-[background-color,color,padding] duration-200",
              "font-sans text-[0.6rem] font-bold tracking-[0.18em] uppercase",
              "[writing-mode:vertical-rl]",
              // The active tab is pulled proud of the edge, the way a marked
              // up script fans open at the section you are working in.
              isActive
                ? "border-projector bg-projector pr-3 text-ink"
                : "border-fog/40 bg-ink/85 text-screen/70 hover:border-projector hover:pr-2.5 hover:text-projector",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
