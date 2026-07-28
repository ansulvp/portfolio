import type { InterestCard as InterestCardData } from "@/data/personal";
import { cn } from "@/lib/utils";

interface InterestCardProps {
  card: InterestCardData;
  className?: string;
}

/**
 * Hand authored frame. Every side bows a little, the corners miss each other,
 * and the top left overshoots the way a marker does when the hand keeps going.
 *
 * Doodle budget note: the two or three marks per section cap counts annotations,
 * meaning the margin notes. This frame is part of the card component itself, the
 * same way the tape strip is, so it repeats once per card rather than counting
 * against Reel 04. Reel 04 therefore carries 2 annotations: the note beside the
 * film log and the note beside the director's statement.
 */
const FRAME_PATH = [
  "M 12 15",
  "C 68 9, 124 14, 180 10",
  "C 224 7, 268 13, 309 9",
  "C 312 52, 306 96, 311 140",
  "C 313 158, 308 176, 310 189",
  "C 254 192, 197 187, 140 191",
  "C 97 194, 55 188, 13 192",
  "C 9 150, 15 106, 8 62",
  "C 6 46, 11 30, 9 18",
  "L 26 12",
].join(" ");

/**
 * Scrapbook card. The tape strip comes from .scrapbook-card in globals.css, so
 * this only draws the paper, the wobbly frame, and the copy. Rotation is
 * deterministic per card and straightens on hover.
 */
export default function InterestCard({ card, className }: InterestCardProps) {
  const rotationStyle = {
    "--card-rotate": `${card.rotationDeg}deg`,
  } as React.CSSProperties;

  return (
    <article
      data-testid="scrapbook-card"
      aria-labelledby={`${card.id}-title`}
      style={rotationStyle}
      className={cn(
        "scrapbook-card relative flex flex-col bg-[#EFE6D6] px-4 pt-7 pb-5 @xl:px-7 @xl:pt-9 @xl:pb-8",
        "shadow-[5px_5px_0_0_rgba(20,18,16,0.14)]",
        "[transform:rotate(var(--card-rotate))] hover:[transform:rotate(0deg)]",
        "transition-transform duration-300 ease-out",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 320 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d={FRAME_PATH}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="relative">
        <h4
          id={`${card.id}-title`}
          className="font-serif text-base font-semibold leading-tight text-ink @xl:text-2xl"
        >
          {card.title}
        </h4>
        <div aria-hidden="true" className="mt-2 h-[2px] w-10 bg-velvet @xl:mt-3" />
        <p className="mt-2 max-w-[46ch] font-sans text-[0.74rem] leading-snug text-ink/70 @xl:mt-4 @xl:text-[0.95rem] @xl:leading-relaxed">
          {card.description}
        </p>
      </div>
    </article>
  );
}
