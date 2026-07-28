import Kicker from "@/components/ui/Kicker";
import Headline from "@/components/ui/Headline";
import { cn } from "@/lib/utils";

interface SectionShellProps {
  /** Anchor target and page id, e.g. "projects". */
  id: string;
  /** Reel marker copy, e.g. "REEL 02". */
  reel: string;
  kicker: string;
  headline: React.ReactNode;
  children: React.ReactNode;
  /** "light" flips the section to the cream stock used by the Off Screen run. */
  tone?: "dark" | "light";
  className?: string;
  headerExtra?: React.ReactNode;
  /**
   * Hands the children whatever height the header leaves over, as a flex
   * column. The puzzle uses it to size its board off real leftover space
   * instead of a hand tuned calc that only holds at one viewport.
   */
  fill?: boolean;
}

/**
 * Shared page frame: reel marker in the top corner, kicker plus headline, then
 * content, all sized to one leaf of the book.
 *
 * Vertical rhythm is set for a fixed height page rather than a scrolling
 * document, and the headline runs a step smaller than the cover for the same
 * reason. Nothing here scrolls: a page that will not fit is split in the page
 * model instead.
 */
export default function SectionShell({
  id,
  reel,
  kicker,
  headline,
  children,
  tone = "dark",
  className,
  headerExtra,
  fill = false,
}: SectionShellProps) {
  const headingId = `${id}-headline`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "relative flex h-full flex-col justify-center px-5 pt-5 pb-6 @md:px-8 @md:pt-6 @md:pb-7 @2xl:px-10",
        tone === "dark" ? "bg-ink text-screen" : "bg-screen text-ink",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-6xl",
          fill ? "flex min-h-0 flex-1 flex-col" : null,
        )}
      >
        <div className={cn(fill ? "mb-3 shrink-0 @md:mb-4" : "mb-3 @md:mb-5 @2xl:mb-7")}>
          <p
            className={cn(
              "mb-2 font-sans text-[0.68rem] font-bold uppercase tracking-[0.3em] @md:mb-3 @2xl:mb-4",
              // ink/50 on cream measures 3.4:1, under AA for 11px bold.
              tone === "dark" ? "text-fog" : "text-ink/70",
            )}
          >
            {reel}
          </p>
          <Kicker tone={tone}>{kicker}</Kicker>
          <Headline
            id={headingId}
            className="mt-3 max-w-4xl text-[clamp(1.3rem,7.2cqw,3rem)]"
          >
            {headline}
          </Headline>
          {headerExtra}
        </div>
        {fill ? <div className="flex min-h-0 flex-1 flex-col">{children}</div> : children}
      </div>
    </section>
  );
}
