import { PAGE_COUNT } from "./bookModel";

interface PageNumberProps {
  /** Zero based page index. Printed one based, the way a script paginates. */
  index: number;
}

/**
 * Screenplay pagination, printed on the desk below the book rather than on the
 * paper. It always sits on the black stage, so unlike everything inside the
 * covers it does not have to invert for the cream run.
 */
export default function PageNumber({ index }: PageNumberProps) {
  return (
    <div
      data-testid="page-number"
      className="pointer-events-none flex items-baseline gap-2"
    >
      <span className="font-serif text-sm leading-none text-screen/70">
        {`${index + 1}.`}
      </span>
      <span className="font-sans text-[0.55rem] tracking-[0.24em] text-fog uppercase">
        {`of ${PAGE_COUNT}`}
      </span>
    </div>
  );
}
