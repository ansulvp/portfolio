"use client";

import { useCallback } from "react";
import { useBook } from "@/components/book/BookContext";
import type { TabId } from "@/components/book/bookModel";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  /** Absent on the contact link, which leaves the page. */
  tab?: TabId;
  /** Page id the link turns to. Absent means let the browser have the href. */
  pageId?: string;
}

// TODO: Ansul: replace with real address
const CONTACT_MAILTO = "mailto:ansul.patel@example.com";

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Work", href: "#projects", tab: "projects", pageId: "projects" },
  { label: "Experience", href: "#experience", tab: "experience", pageId: "experience" },
  { label: "Off Screen", href: "#personal", tab: "personal", pageId: "personal" },
  { label: "Play", href: "#minigame", tab: "minigame", pageId: "minigame" },
  { label: "Contact", href: CONTACT_MAILTO },
];

/**
 * The title bar. It sits above the book rather than inside it, so it is the one
 * thing on screen that never turns.
 *
 * The old scroll listener and IntersectionObserver are gone: nothing scrolls
 * now, so there is no scroll offset to threshold and no section geometry to
 * observe. The bar takes its ink permanently and reads the active section
 * straight off the book, and the hrefs stay real so the markup still describes
 * where each link goes.
 */
export default function Nav() {
  const book = useBook();

  const handleJump = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, pageId: string | undefined) => {
      if (!pageId || !book) return;
      // Let modified clicks behave like ordinary link clicks.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      book.goToId(pageId);
    },
    [book],
  );

  const heroActive = book ? book.activeTab === "hero" : true;

  return (
    <nav
      aria-label="Main Navigation"
      className="fixed inset-x-0 top-0 z-50 border-b border-fog/25 bg-ink/95 backdrop-blur-md"
    >
      {/* Height is the book's top offset. Keep the two in step: Book.tsx pins
          the spread to top-14 sm:top-16 so a leaf never runs under the bar. */}
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-3 sm:h-16 sm:gap-6 sm:px-10">
        <a
          href="#hero"
          data-active={heroActive ? "true" : "false"}
          aria-current={heroActive ? "true" : undefined}
          aria-label="A. Patel, back to the cover"
          onClick={(event) => handleJump(event, "hero")}
          className="flex min-h-[44px] shrink-0 items-center gap-2.5"
        >
          <span
            aria-hidden="true"
            className={cn(
              "relative flex h-8 w-8 items-center justify-center border font-serif text-[0.65rem] font-semibold tracking-[0.06em] transition-colors duration-200 sm:h-9 sm:w-9 sm:text-xs",
              heroActive ? "border-projector text-projector" : "border-fog/50 text-screen/80",
            )}
          >
            AP
            <span className="absolute top-1.5 -left-px h-1 w-[3px] bg-projector/70" />
            <span className="absolute bottom-1.5 -left-px h-1 w-[3px] bg-projector/70" />
            <span className="absolute top-1.5 -right-px h-1 w-[3px] bg-projector/70" />
            <span className="absolute -right-px bottom-1.5 h-1 w-[3px] bg-projector/70" />
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "hidden font-serif text-sm font-semibold tracking-[0.24em] uppercase transition-colors duration-200 sm:inline",
              heroActive ? "text-projector" : "text-screen/80",
            )}
          >
            A. Patel<span className="text-projector">.</span>
          </span>
        </a>

        {/* Single compact row on mobile. It scrolls inside itself rather than
            pushing the document wide, so 375px never gains a horizontal bar.
            Below md this row is also where the edge tabs collapse to. */}
        <div className="ml-auto flex min-w-0 items-center overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV_ITEMS.map((item) => {
            const isActive = item.tab !== undefined && book?.activeTab === item.tab;
            return (
              <a
                key={item.href}
                href={item.href}
                data-active={isActive ? "true" : "false"}
                aria-current={isActive ? "true" : undefined}
                onClick={(event) => handleJump(event, item.pageId)}
                className={cn(
                  "relative flex min-h-[44px] shrink-0 items-center px-2.5 font-sans text-[0.7rem] font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-200 sm:px-3 sm:text-xs sm:tracking-[0.16em]",
                  isActive ? "text-projector" : "text-screen/70 hover:text-screen",
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-2.5 left-1/2 h-[2px] w-3.5 -translate-x-1/2 bg-projector transition-opacity duration-200",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                />
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
