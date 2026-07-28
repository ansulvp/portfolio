"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type KeyboardSensorOptions,
  type PointerSensorOptions,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arraySwap,
  rectSwappingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { useReducedMotion } from "framer-motion";
import { Clapperboard, Shuffle } from "lucide-react";
import PuzzleTile from "./PuzzleTile";
import WinOverlay from "./WinOverlay";
import {
  BEST_SCORES_KEY,
  EMPTY_BEST_SCORES,
  beatsBest,
  createTiles,
  gridKey,
  homeIndexFromId,
  isSolved,
  normalizeBestScores,
  shuffleTiles,
  solvedOrder,
  tileId,
  withBestScore,
  type BestScores,
  type GridSize,
} from "@/data/puzzle";
import { cn, formatClock, readStorage, writeStorage } from "@/lib/utils";

interface Round {
  size: GridSize;
  /** order[position] holds the home index of the tile sitting in that slot. */
  order: number[];
}

const CONTROL_BASE =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border px-5 py-3 " +
  "font-sans text-xs font-semibold uppercase tracking-[0.14em] " +
  "transition-colors duration-200 sm:text-sm";

/** Full strength fog so the border clears 3:1 against ink, same as Button. */
const CONTROL_IDLE =
  "border-fog bg-transparent text-screen hover:border-projector hover:text-projector";

const CONTROL_ACTIVE =
  "border-projector bg-projector text-ink hover:bg-transparent hover:text-projector";

/** A 5px threshold keeps taps working as taps and drags reading as drags. */
const POINTER_OPTIONS: PointerSensorOptions = { activationConstraint: { distance: 5 } };
const KEYBOARD_OPTIONS: KeyboardSensorOptions = {
  coordinateGetter: sortableKeyboardCoordinates,
};

function Stat({
  label,
  value,
  testId,
}: {
  label: string;
  value: string;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId}
      className="flex-1 border-r border-fog/25 px-3 py-2 last:border-r-0 sm:px-4"
    >
      <p className="font-sans text-[0.6rem] font-bold uppercase tracking-[0.28em] text-fog">
        {label}
      </p>
      <p className="mt-1 font-serif text-lg leading-none text-screen tabular-nums sm:text-xl">
        {value}
      </p>
    </div>
  );
}

export default function PosterPuzzle() {
  // First paint is the assembled poster in home order. Shuffling happens in an
  // effect: a random board built during render would not survive hydration.
  const [round, setRound] = useState<Round>(() => ({ size: 3, order: solvedOrder(3) }));
  const [mounted, setMounted] = useState(false);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const [bestScores, setBestScores] = useState<BestScores>(EMPTY_BEST_SCORES);
  /** Home index of the tile waiting for a partner in a tap to swap pair. */
  const [selected, setSelected] = useState<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  /** True from drag start until just after drop, so the trailing click on the
   *  dragged tile is not read as a tap. */
  const draggingRef = useRef(false);

  const prefersReduced = useReducedMotion() === true;
  // Held back until after mount so the hydrated markup matches the server.
  const reduced = mounted && prefersReduced;

  const { size, order } = round;
  const tiles = useMemo(() => createTiles(size), [size]);
  const items = useMemo(() => order.map((homeIndex) => tileId(homeIndex)), [order]);
  const best = bestScores[gridKey(size)];

  useEffect(() => {
    setBestScores(normalizeBestScores(readStorage<unknown>(BEST_SCORES_KEY, null)));
    setRound({ size: 3, order: shuffleTiles(3) });
    setMounted(true);
  }, []);

  const startRound = useCallback((nextSize: GridSize) => {
    startedAtRef.current = null;
    setRound({ size: nextSize, order: shuffleTiles(nextSize) });
    setMoves(0);
    setSeconds(0);
    setRunning(false);
    setWon(false);
    setNewBest(false);
    setSelected(null);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const startedAt = startedAtRef.current;
      if (startedAt === null) return;
      setSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!mounted || won || moves === 0 || !isSolved(order)) return;

    const startedAt = startedAtRef.current;
    const finalSeconds = startedAt === null ? 0 : Math.floor((Date.now() - startedAt) / 1000);
    startedAtRef.current = null;

    const key = gridKey(size);
    const record = beatsBest(bestScores, key, moves);
    if (record) {
      const next = withBestScore(bestScores, key, { moves, seconds: finalSeconds });
      setBestScores(next);
      writeStorage(BEST_SCORES_KEY, next);
    }

    setSeconds(finalSeconds);
    setRunning(false);
    setNewBest(record);
    setWon(true);
  }, [bestScores, mounted, moves, order, size, won]);

  const sensors = useSensors(
    useSensor(PointerSensor, POINTER_OPTIONS),
    useSensor(KeyboardSensor, KEYBOARD_OPTIONS),
  );

  /** The one place a swap happens, shared by dragging and tapping. */
  const swapHomeIndexes = useCallback(
    (firstHome: number, secondHome: number) => {
      const from = order.indexOf(firstHome);
      const to = order.indexOf(secondHome);
      if (from === -1 || to === -1 || from === to) return;

      if (startedAtRef.current === null) {
        startedAtRef.current = Date.now();
        setRunning(true);
      }
      setRound({ size, order: arraySwap(order, from, to) });
      setMoves((count) => count + 1);
    },
    [order, size],
  );

  const releaseDragFlag = useCallback(() => {
    // The click generated by the drop lands right after this handler, so the
    // flag is cleared a task later.
    window.setTimeout(() => {
      draggingRef.current = false;
    }, 0);
  }, []);

  const handleDragStart = useCallback(() => {
    draggingRef.current = true;
    setSelected(null);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      releaseDragFlag();
      if (won) return;
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      swapHomeIndexes(homeIndexFromId(String(active.id)), homeIndexFromId(String(over.id)));
    },
    [releaseDragFlag, swapHomeIndexes, won],
  );

  /**
   * Pointer alternative to dragging (WCAG 2.5.7): first tap arms a tile, second
   * tap trades the two. Tapping the armed tile again puts it back down.
   */
  const handleTileActivate = useCallback(
    (homeIndex: number) => {
      if (won || draggingRef.current) return;
      if (selected === null) {
        setSelected(homeIndex);
        return;
      }
      if (selected === homeIndex) {
        setSelected(null);
        return;
      }
      swapHomeIndexes(selected, homeIndex);
      setSelected(null);
    },
    [selected, swapHomeIndexes, won],
  );

  const tileNumber = useCallback((id: UniqueIdentifier) => homeIndexFromId(String(id)) + 1, []);
  const slotNumber = useCallback(
    (id: UniqueIdentifier) => order.indexOf(homeIndexFromId(String(id))) + 1,
    [order],
  );

  const announcements = useMemo<Announcements>(
    () => ({
      onDragStart: ({ active }) =>
        `Picked up tile ${tileNumber(active.id)} from position ${slotNumber(active.id)}.`,
      onDragOver: ({ active, over }) =>
        over
          ? `Tile ${tileNumber(active.id)} is over position ${slotNumber(over.id)}.`
          : `Tile ${tileNumber(active.id)} is not over a position.`,
      onDragEnd: ({ active, over }) =>
        over
          ? `Tile ${tileNumber(active.id)} swapped with position ${slotNumber(over.id)}.`
          : `Tile ${tileNumber(active.id)} went back where it was.`,
      onDragCancel: ({ active }) => `Move cancelled. Tile ${tileNumber(active.id)} stayed put.`,
    }),
    [slotNumber, tileNumber],
  );

  const accessibility = useMemo(() => ({ announcements }), [announcements]);

  return (
    <div className="mt-4 grid min-h-0 flex-1 gap-6 @4xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)] @4xl:grid-rows-[minmax(0,1fr)] @4xl:items-stretch @4xl:gap-14">
      {/* The board takes whatever height the leaf has left over rather than a
          hand tuned calc. A square board sized off width alone runs a page off
          the bottom at 1280, and any fixed subtraction that fixed that broke
          either 375 or 1920. Flex leftover space is correct at all three. */}
      <div className="flex min-h-0 w-full flex-col">
        <div
          className="flex items-stretch border border-fog/25"
          role="group"
          aria-label="Puzzle scoreboard"
        >
          <Stat label="Moves" value={String(moves)} testId="move-counter" />
          <Stat label="Time" value={formatClock(seconds)} testId="timer-display" />
          <Stat label="Best" value={best ? `${best.moves}` : "not set"} />
        </div>

        <div className="relative mt-3 flex min-h-0 flex-1 justify-center">
          {/* Square, sized off its own height, so the win overlay covers the
              board exactly and never the empty column beside it. */}
          <div className="relative aspect-square h-full max-w-full">
          <DndContext
            id="poster-puzzle"
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={releaseDragFlag}
            autoScroll={false}
            accessibility={accessibility}
          >
            <SortableContext items={items} strategy={rectSwappingStrategy}>
              <div
                data-grid={gridKey(size)}
                role="group"
                aria-label={`Poster tiles, ${size} by ${size} board`}
                className="grid h-full w-full gap-[3px] border border-projector/30 bg-ink p-[3px]"
                style={{
                  gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
                }}
              >
                {order.map((homeIndex, position) => (
                  <PuzzleTile
                    key={tiles[homeIndex].id}
                    tile={tiles[homeIndex]}
                    size={size}
                    position={position}
                    locked={won}
                    reduced={reduced}
                    selected={selected === homeIndex}
                    onActivate={handleTileActivate}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {won ? (
            <WinOverlay
              moves={moves}
              seconds={seconds}
              size={size}
              newBest={newBest}
              onPlayAgain={() => startRound(size)}
            />
          ) : null}
          </div>
        </div>

        <div className="mt-3 flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startRound(size)}
            className={cn(CONTROL_BASE, CONTROL_IDLE)}
          >
            <Shuffle aria-hidden="true" className="h-4 w-4" />
            Reshuffle
          </button>
          <button
            type="button"
            data-testid="mode-toggle"
            aria-pressed={size === 4}
            onClick={() => startRound(size === 3 ? 4 : 3)}
            className={cn(CONTROL_BASE, size === 4 ? CONTROL_ACTIVE : CONTROL_IDLE)}
          >
            <Clapperboard aria-hidden="true" className="h-4 w-4" />
            {"Director's Cut (4x4)"}
          </button>
        </div>
      </div>

      {/* Beside the board where there is room for it. Below lg it would push
          the leaf past the fold, and the instruction line above the board
          already says what the move set is. */}
      <aside className="hidden min-h-0 border border-fog/25 p-5 @4xl:block">
        <h3 className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.3em] text-projector">
          House rules
        </h3>
        <ul className="mt-4 space-y-3 font-sans text-sm leading-relaxed text-fog">
          <li>Drag one tile onto another and the two trade places. That is the whole move set.</li>
          <li>
            No dragging required: tap a tile to pick it out, tap a second one, and they swap.
            Handy on a phone, where the page still scrolls straight through the board.
          </li>
          <li>
            Keyboard works too: focus a tile, press space, steer with the arrow keys, press space
            again to drop it.
          </li>
          <li>The clock starts on your first swap, not when you scrolled in here.</li>
          <li>
            Best score is fewest moves, kept per size in this browser. The timer is there to make
            you nervous.
          </li>
        </ul>
      </aside>
    </div>
  );
}
