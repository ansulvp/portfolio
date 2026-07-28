import { directorsStatement } from "@/data/personal";

interface DirectorsStatementProps {
  /**
   * False when the leaf above already carries "Director's Statement" as its
   * own heading, so the title is not announced twice in a row.
   */
  showHeading?: boolean;
}

/**
 * The first person block. Velvet quotation slug anchors the pull quote, the
 * body sits at a readable measure, and the credit line closes it out.
 */
export default function DirectorsStatement({
  showHeading = true,
}: DirectorsStatementProps) {
  return (
    <div data-testid="directors-statement" className="relative">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1 border-b-2 border-ink pb-2">
        {showHeading ? (
          <h3 className="font-serif text-[clamp(1.25rem,5cqw,2rem)] font-semibold leading-none text-ink">
            {"Director's Statement"}
          </h3>
        ) : null}
        <p className="font-sans text-[0.65rem] font-bold uppercase tracking-[0.2em] text-ink/70">
          Filed under: what happens next
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4 @2xl:mt-8 @2xl:flex-row @2xl:gap-10">
        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center bg-velvet @2xl:h-14 @2xl:w-14"
        >
          <span className="translate-y-1.5 font-serif text-4xl leading-none text-screen @2xl:translate-y-2 @2xl:text-5xl">
            &ldquo;
          </span>
        </div>

        <div className="min-w-0">
          <blockquote>
            <p className="max-w-[24ch] font-serif text-[clamp(1.1rem,4.8cqw,1.9rem)] italic leading-[1.2] text-ink">
              {directorsStatement.quote}
            </p>
          </blockquote>

          <div aria-hidden="true" className="mt-5 h-[2px] w-16 bg-velvet" />

          <p className="mt-4 max-w-[65ch] font-sans text-[0.9rem] leading-relaxed text-ink/70 @xl:text-base">
            {directorsStatement.body}
          </p>

          <p className="mt-5 font-sans text-[0.65rem] font-bold uppercase tracking-[0.22em] text-velvet">
            {"Ansul Patel, director's statement"}
          </p>
        </div>
      </div>
    </div>
  );
}
