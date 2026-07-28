"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import PosterImage from "./PosterImage";
import { formatClock } from "@/lib/utils";
import type { GridSize } from "@/data/puzzle";

interface WinOverlayProps {
  moves: number;
  seconds: number;
  size: GridSize;
  /** True when this run beat the stored record for the difficulty. */
  newBest: boolean;
  onPlayAgain: () => void;
}

/**
 * Contained victory card. It sits inside the board wrapper rather than over the
 * whole page, so there is no focus trap and no scroll lock to undo.
 */
export default function WinOverlay({
  moves,
  seconds,
  size,
  newBest,
  onPlayAgain,
}: WinOverlayProps) {
  const playAgainRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion() === true;

  useEffect(() => {
    playAgainRef.current?.focus({ preventScroll: true });
  }, []);

  const followUp =
    size === 3
      ? "The director's cut is harder."
      : "Nothing harder left. Now do it in fewer moves.";

  return (
    <motion.div
      data-testid="win-overlay"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.28, ease: "easeOut" }}
      className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-ink/95 px-5 py-6 text-center"
    >
      {/* Scoped grain, not the page level .film-grain, so the flicker stays
          inside the board and does not stack on the layout wide layer. */}
      <div
        aria-hidden="true"
        className={reduced ? "grain-layer" : "grain-layer grain-flicker"}
      />

      <motion.div
        initial={reduced ? false : { scale: 0.72, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          reduced ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 18, delay: 0.06 }
        }
        className="w-20 border border-projector/40 sm:w-28"
      >
        <div className="aspect-square">
          <PosterImage label="The assembled ANSUL PATEL: THE MOTION PICTURE poster" />
        </div>
      </motion.div>

      <div id="win-summary" role="status" aria-live="polite" className="max-w-[34ch]">
        <p className="font-serif text-xl leading-tight text-screen sm:text-2xl">
          {`That's a wrap. ${moves} moves, ${formatClock(seconds)}.`}
        </p>
        <p className="mt-2 font-sans text-sm leading-relaxed text-fog">{followUp}</p>
        {newBest ? (
          <p className="mt-2 font-sans text-[0.7rem] font-bold uppercase tracking-[0.22em] text-projector">
            New best for this size
          </p>
        ) : null}
      </div>

      <button
        ref={playAgainRef}
        type="button"
        onClick={onPlayAgain}
        aria-describedby="win-summary"
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center border border-projector bg-projector px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors duration-200 hover:bg-transparent hover:text-projector sm:text-sm"
      >
        Play again
      </button>
    </motion.div>
  );
}
