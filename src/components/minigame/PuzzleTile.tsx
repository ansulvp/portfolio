"use client";

import type { CSSProperties } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import PosterImage from "./PosterImage";
import { sliceFor, type GridSize, type PuzzleTileData } from "@/data/puzzle";
import { cn } from "@/lib/utils";

/** Overshooting curve so a dropped tile settles with a spring instead of a fade. */
const SPRING_DROP = { duration: 260, easing: "cubic-bezier(0.2, 1.35, 0.35, 1)" };

interface PuzzleTileProps {
  tile: PuzzleTileData;
  size: GridSize;
  /** Slot the tile currently occupies, 0 indexed. */
  position: number;
  /** True once the board is solved, which freezes dragging. */
  locked: boolean;
  /** Passed down so the whole board reads the media query in one place. */
  reduced: boolean;
  /** True when this tile is the pending half of a tap to swap pair. */
  selected: boolean;
  /** Pointer alternative to dragging: tap one tile, then tap its partner. */
  onActivate: (homeIndex: number) => void;
}

export default function PuzzleTile({
  tile,
  size,
  position,
  locked,
  reduced,
  selected,
  onActivate,
}: PuzzleTileProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } =
    useSortable({
      id: tile.id,
      disabled: locked,
      transition: reduced ? null : SPRING_DROP,
    });

  // Every tile is the same size, so drop the strategy's scale terms and keep
  // the lift scale for ourselves.
  const translate = transform
    ? CSS.Transform.toString({ ...transform, scaleX: 1, scaleY: 1 })
    : undefined;
  const lifted = isDragging && !reduced;

  const style: CSSProperties = {
    transform: lifted ? `${translate ?? "translate3d(0px, 0px, 0)"} scale(1.05)` : translate,
    transition,
    zIndex: isDragging ? 30 : undefined,
    opacity: isDragging ? 0.9 : undefined,
    boxShadow: lifted ? "5px 5px 0 0 #7A2E2E" : undefined,
    // pan-y leaves vertical scrolling with the browser, so a finger on the board
    // never traps the page. Sideways drags still reach dnd-kit, and tap to swap
    // covers every move without dragging at all.
    touchAction: locked ? undefined : "pan-y",
  };

  return (
    <button
      type="button"
      ref={setNodeRef}
      style={style}
      data-testid="puzzle-tile"
      data-home={tile.homeIndex === position ? "true" : "false"}
      className={cn(
        "puzzle-tile relative block h-full w-full min-h-[44px] min-w-[44px] cursor-grab",
        "overflow-hidden border-0 bg-ink p-0 outline-offset-[-2px]",
        isDragging && "cursor-grabbing",
        isOver && !isDragging && "outline-2 outline-dashed outline-projector",
        selected && !isDragging && "outline-2 outline-projector",
        locked && "cursor-default",
      )}
      aria-label={`Tile ${tile.homeIndex + 1}, currently in position ${position + 1}. Tap to select it, then tap another tile to trade places, or press space to pick it up.`}
      {...attributes}
      {...listeners}
      aria-pressed={selected}
      onClick={() => onActivate(tile.homeIndex)}
      // Comes after the dnd-kit spread so a solved board stops handing focus to
      // tiles sitting underneath the opaque win card.
      tabIndex={locked ? -1 : undefined}
    >
      <PosterImage slice={sliceFor(tile, size)} />
    </button>
  );
}
