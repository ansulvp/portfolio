import { cn } from "@/lib/utils";

interface ContinuedPageProps {
  /** Anchor id and page id for this leaf. */
  id: string;
  /** Reel marker, e.g. "REEL 04, CONT'D". */
  reel: string;
  /** The leaf's own heading. Runs a step under the section opener. */
  title: string;
  tone?: "dark" | "light";
  children: React.ReactNode;
}

/**
 * Frame for a leaf that continues a section already opened on an earlier page.
 *
 * A continuation gets a light header rather than a repeat of the section's full
 * kicker and display headline. Reprinting the big headline on every leaf would
 * read as a new section starting, and on a fixed height page it would cost
 * roughly eighty vertical pixels that the content actually needs.
 */
export default function ContinuedPage({
  id,
  reel,
  title,
  tone = "dark",
  children,
}: ContinuedPageProps) {
  const headingId = `${id}-headline`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "relative flex h-full flex-col justify-center px-5 pt-5 pb-6 @@2xl:px-8 @@2xl:pt-6 @@2xl:pb-7 @2xl:px-10",
        tone === "dark" ? "bg-ink text-screen" : "bg-screen text-ink",
      )}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-3 @@2xl:mb-5">
          <p
            className={cn(
              "font-sans text-[0.7rem] font-bold tracking-[0.35em] uppercase",
              tone === "dark" ? "text-fog" : "text-ink/70",
            )}
          >
            {reel}
          </p>
          <h2
            id={headingId}
            className={cn(
              "mt-3 font-serif text-[clamp(1.2rem,5.4cqw,2.2rem)] leading-[1.05] font-semibold tracking-[-0.02em]",
              tone === "dark" ? "text-screen" : "text-ink",
            )}
          >
            {title}
          </h2>
        </div>
        {children}
      </div>
    </section>
  );
}
