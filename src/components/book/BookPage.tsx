"use client";

import { forwardRef } from "react";
import { motion, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { PageActiveProvider } from "./PageActiveContext";

/**
 * rotate: the bound book. The sheet swings on the spine from the right half of
 *         the spread to the left half, and lands there as the next left page.
 * slide:  one page at a time, below the breakpoint where a spread stops being
 *         readable. The sheet is drawn off the stack sideways.
 * fade:   the reduced motion substitute. Same navigation, nothing moves.
 */
export type TurnMode = "rotate" | "slide" | "fade";

/**
 * Where a page sits this frame.
 *
 * "leaf-front" and "leaf-back" are the two sides of the one sheet in the
 * reader's hand: the page being left behind, and the page arriving. They are
 * separate elements rather than two faces of a shared parent, because every
 * page in this book stays mounted for the whole session and no page can be
 * moved into another parent without losing its state.
 */
export type PageRole = "left" | "right" | "leaf-front" | "leaf-back";

interface BookPageProps {
  pageId: string;
  index: number;
  /** Stock this page is printed on, so its lit edge reads against the paper. */
  tone: "dark" | "light";
  /** null when the page is not on the open spread at all. */
  role: PageRole | null;
  /** True while the book is showing two pages side by side. */
  spread: boolean;
  mode: TurnMode;
  /** The page the URL and the pagination are pointed at. */
  isCurrent: boolean;
  /**
   * How far the sheet has swung: 0 lying flat on the right half, 1 lying flat
   * on the left. Forward turns run it up, backward turns run it down, so
   * nothing here has to know which way the reader is going.
   */
  travel: MotionValue<number>;
  /** An intermediate sheet of a riffle, drawn without the shading. */
  fast: boolean;
  /** True for the length of a turn. The washes only mean anything then. */
  turning: boolean;
  children: React.ReactNode;
}

/** How far the sheet arcs toward the reader at the top of its swing, in px. */
const LIFT_PX = 26;

/*
 * Every ramp is a module constant so no transform function closes over a prop.
 * A useTransform whose ranges changed identity between renders would resubscribe
 * mid turn and drop frames on the one animation the site is built around.
 */
const TRAVEL: number[] = [0, 1];
const ARC: number[] = [0, 0.5, 1];

const FRONT_ROTATION: number[] = [0, -180];
const BACK_ROTATION: number[] = [180, 0];
// An arc, not a ramp: the sheet is picked up off one half and set down on the
// other, so it has to come back to the paper at the end.
const LIFT: number[] = [0, LIFT_PX, 0];
const SLIDE: string[] = ["0%", "-100%"];
const LEAF_FADE: number[] = [1, 0];
/** The face turns away from the light, and is gone by the time it is edge on. */
const FRONT_WASH_AT: number[] = [0, 0.5];
const FRONT_WASH: number[] = [0, 0.55];
/** The arriving face comes out of shadow as it comes down onto the left half. */
const BACK_WASH_AT: number[] = [0.5, 1];
const BACK_WASH: number[] = [0.55, 0];
/** The left page is in the sheet's shadow the whole way, worst as it arrives. */
const LEFT_WASH: number[] = [0, 0.4];
/** The right page comes out from under the sheet. */
const RIGHT_WASH: number[] = [0.45, 0];
/** The free edge catches light while the sheet is standing up on the spine. */
const EDGE: number[] = [0, 0.85, 0];

/**
 * One page of the book, always mounted so the puzzle timer keeps running, the
 * whole document stays in the markup for crawlers, and turning back to a page
 * finds it exactly as it was left.
 *
 * A page at rest carries no transform. That is load bearing rather than tidy: a
 * transformed ancestor becomes the containing block for position fixed
 * descendants and moves the coordinate space dnd-kit measures pointers against,
 * which would break the project modal and the puzzle drag. Framer writes
 * transforms imperatively, so Book.tsx sweeps the inline styles off once a turn
 * finishes rather than trusting a prop to unmount.
 */
const BookPage = forwardRef<HTMLDivElement, BookPageProps>(function BookPage(
  { pageId, index, tone, role, spread, mode, isCurrent, travel, fast, turning, children },
  ref,
) {
  const frontRotation = useTransform(travel, TRAVEL, FRONT_ROTATION);
  const backRotation = useTransform(travel, TRAVEL, BACK_ROTATION);
  const lift = useTransform(travel, ARC, LIFT);
  const slide = useTransform(travel, TRAVEL, SLIDE);
  const leafFade = useTransform(travel, TRAVEL, LEAF_FADE);
  const frontWash = useTransform(travel, FRONT_WASH_AT, FRONT_WASH);
  const backWash = useTransform(travel, BACK_WASH_AT, BACK_WASH);
  const leftWash = useTransform(travel, TRAVEL, LEFT_WASH);
  const rightWash = useTransform(travel, TRAVEL, RIGHT_WASH);
  const edge = useTransform(travel, ARC, EDGE);

  const isFront = role === "leaf-front";
  const isBack = role === "leaf-back";
  const isLeaf = isFront || isBack;
  const shaded = isLeaf && mode === "rotate" && !fast;

  // Half the spread, or the whole page when the book is showing one at a time.
  // On the left when the page has been turned onto the left half, or is about
  // to be; on the right otherwise.
  const onLeft = spread && (role === "left" || isBack);
  const style: MotionStyle = {
    left: spread ? (onLeft ? 0 : "50%") : 0,
    width: spread ? "50%" : "100%",
    zIndex: isLeaf ? 30 : 10,
    visibility: role === null ? "hidden" : "visible",
  };

  if (isLeaf && mode === "rotate") {
    // Both faces pivot on the spine: the front on its own left edge, the back
    // on its own right edge, which is the same line down the middle of the
    // book. Half a turn apart, so exactly one of them faces the reader.
    style.transformOrigin = onLeft ? "right center" : "left center";
    style.rotateY = isFront ? frontRotation : backRotation;
    style.z = lift;
    style.backfaceVisibility = "hidden";
    style.willChange = "transform";
  } else if (isLeaf && mode === "slide") {
    style.x = slide;
    style.willChange = "transform";
  } else if (isLeaf && mode === "fade") {
    style.opacity = leafFade;
  }

  return (
    <motion.div
      ref={ref}
      data-page-id={pageId}
      data-page-index={index}
      data-current={isCurrent ? "true" : "false"}
      data-page-role={role ?? "off"}
      data-turning={isLeaf ? "true" : "false"}
      aria-hidden={role === null ? true : undefined}
      inert={role === null ? true : undefined}
      style={style}
      className={cn(
        "absolute inset-y-0",
        role === "left" || role === "right" ? null : "pointer-events-none",
      )}
    >
      {/*
        The container the page lays itself out against. Everything inside sizes
        off this rather than off the viewport, because a page is now half the
        window wide and viewport units would set type for a screen twice the
        size of the paper it is printed on.

        The extra margin on the gutter side is bookbinding rather than styling:
        a sheet standing up on the spine leans toward the reader and covers the
        inner edge of the page behind it, so nothing may be set there. The stock
        colour is carried here as well as inside the section, because that
        margin is page, not stage.
      */}
      <div
        className={cn(
          "@container relative h-full w-full overflow-hidden",
          tone === "dark" ? "bg-ink" : "bg-screen",
          spread ? (onLeft ? "pr-[3.5%]" : "pl-[3.5%]") : null,
        )}
      >
        <PageActiveProvider value={role !== null}>{children}</PageActiveProvider>

        {shaded ? (
          <>
            {/*
              Turn shading, all of it flat washes at moving opacity rather than
              gradients: the light the sheet loses as it stands up, and the lit
              edge of the paper itself.
            */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black"
              style={{ opacity: isFront ? frontWash : backWash }}
            />
            <motion.div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-0 w-px",
                onLeft ? "left-0" : "right-0",
                tone === "dark" ? "bg-screen" : "bg-ink",
              )}
              style={{ opacity: edge }}
            />
          </>
        ) : null}

        {/*
          The shadow the standing sheet throws across the half of the spread it
          is over. Only while a turn is running: at rest there is nothing up
          there to cast it.
        */}
        {turning && mode === "rotate" && !fast && (role === "left" || role === "right") ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: role === "left" ? leftWash : rightWash }}
          />
        ) : null}

        {mode === "slide" && isFront ? (
          <motion.div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 w-px",
              tone === "dark" ? "bg-screen/60" : "bg-ink/60",
            )}
          />
        ) : null}
      </div>
    </motion.div>
  );
});

export default BookPage;
