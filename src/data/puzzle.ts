/**
 * Poster puzzle model: tile geometry, shuffling, solvability, and best score storage.
 *
 * The board is a SWAP puzzle. Dragging tile A onto tile B trades their two
 * positions, so there is no blank square and no sliding. That distinction
 * matters for the parity utilities below.
 */

/** Board width in tiles. 3 is the default cut, 4 is the director's cut. */
export type GridSize = 3 | 4;

/** String form of a grid size, used for storage keys and the data-grid hook. */
export type GridKey = "3x3" | "4x4";

export interface PuzzleTileData {
  /** Stable dnd-kit identifier, e.g. "tile-4". */
  id: string;
  /** Position this tile belongs in when the poster is assembled. */
  homeIndex: number;
  /** Row of the home position, derived from homeIndex. */
  row: number;
  /** Column of the home position, derived from homeIndex. */
  col: number;
}

/** Side length of the poster artwork in SVG user units. Divisible by 3 and 4. */
export const POSTER_UNITS = 300;

/** localStorage key for the fewest-moves record per difficulty. */
export const BEST_SCORES_KEY = "ansul_puzzle_best_scores";

export interface BestScore {
  moves: number;
  seconds: number;
}

export type BestScores = Record<GridKey, BestScore | null>;

export const EMPTY_BEST_SCORES: BestScores = { "3x3": null, "4x4": null };

/** Sub-rectangle of the poster that a single tile reveals. */
export interface PosterSlice {
  x: number;
  y: number;
  size: number;
}

export function gridKey(size: GridSize): GridKey {
  return size === 3 ? "3x3" : "4x4";
}

export function tileId(homeIndex: number): string {
  return `tile-${homeIndex}`;
}

/** Reverses tileId. Returns -1 when the identifier is not one of ours. */
export function homeIndexFromId(id: string): number {
  if (!id.startsWith("tile-")) return -1;
  const parsed = Number.parseInt(id.slice(5), 10);
  return Number.isInteger(parsed) ? parsed : -1;
}

/** Builds size * size tiles with home indexes 0 to n-1 and derived row/col. */
export function createTiles(size: GridSize): PuzzleTileData[] {
  const tiles: PuzzleTileData[] = [];
  for (let homeIndex = 0; homeIndex < size * size; homeIndex += 1) {
    tiles.push({
      id: tileId(homeIndex),
      homeIndex,
      row: Math.floor(homeIndex / size),
      col: homeIndex % size,
    });
  }
  return tiles;
}

/** The assembled arrangement: every tile sitting on its own home index. */
export function solvedOrder(size: GridSize): number[] {
  return Array.from({ length: size * size }, (_, index) => index);
}

/** Which window of the poster a tile shows, in poster units. */
export function sliceFor(tile: PuzzleTileData, size: GridSize): PosterSlice {
  const cell = POSTER_UNITS / size;
  return { x: tile.col * cell, y: tile.row * cell, size: cell };
}

/**
 * Number of pairs that sit out of ascending order. This is the standard
 * inversion count used for sliding puzzle parity checks.
 */
export function countInversions(order: number[]): number {
  let inversions = 0;
  for (let i = 0; i < order.length; i += 1) {
    for (let j = i + 1; j < order.length; j += 1) {
      if (order[i] > order[j]) inversions += 1;
    }
  }
  return inversions;
}

/** True when every home index appears exactly once. */
export function isCompletePermutation(order: number[], size: GridSize): boolean {
  const total = size * size;
  if (order.length !== total) return false;
  const seen = new Set<number>();
  for (const value of order) {
    if (!Number.isInteger(value) || value < 0 || value >= total) return false;
    if (seen.has(value)) return false;
    seen.add(value);
  }
  return true;
}

/**
 * Inversion parities that can reach the solved board.
 *
 * A classic 15-puzzle would list only the even parity, because sliding a tile
 * into the blank preserves parity. Here a move is a straight transposition of
 * two tiles, and a transposition flips parity, so both parities are reachable
 * and every complete permutation is solvable. The parity machinery is kept
 * because the spec calls for an inversion count check, and it stays honest:
 * swap the set below for `[0]` and this becomes a correct 15-puzzle test.
 */
const REACHABLE_PARITIES: ReadonlySet<number> = new Set<number>([0, 1]);

export function isSolvable(order: number[], size: GridSize): boolean {
  if (!isCompletePermutation(order, size)) return false;
  return REACHABLE_PARITIES.has(countInversions(order) % 2);
}

/** True when every tile sits on its home index. */
export function isSolved(order: number[]): boolean {
  return order.every((homeIndex, position) => homeIndex === position);
}

/** How many tiles are sitting somewhere other than home. */
export function countDisplaced(order: number[]): number {
  let displaced = 0;
  for (let position = 0; position < order.length; position += 1) {
    if (order[position] !== position) displaced += 1;
  }
  return displaced;
}

function fisherYates(source: number[], random: () => number): number[] {
  const shuffled = source.slice();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const swap = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = swap;
  }
  return shuffled;
}

/**
 * Returns a starting arrangement that is solvable, not already solved, and not
 * trivially close to solved: at least half the tiles must be away from home.
 * `random` is injectable so a test can drive this deterministically.
 *
 * Never call this during render. Shuffling on the server and again on the
 * client produces two different boards and a hydration mismatch.
 */
export function shuffleTiles(size: GridSize, random: () => number = Math.random): number[] {
  const total = size * size;
  const minimumDisplaced = Math.ceil(total / 2);

  for (let attempt = 0; attempt < 64; attempt += 1) {
    const candidate = fisherYates(solvedOrder(size), random);
    if (!isSolvable(candidate, size)) continue;
    if (isSolved(candidate)) continue;
    if (countDisplaced(candidate) < minimumDisplaced) continue;
    return candidate;
  }

  // Deterministic fallback: rotate by one, which displaces every single tile.
  return solvedOrder(size).map((_, position) => (position + 1) % total);
}

function parseScore(value: unknown): BestScore | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const moves = record.moves;
  const seconds = record.seconds;
  if (typeof moves !== "number" || !Number.isFinite(moves) || moves <= 0) return null;
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) return null;
  return { moves: Math.round(moves), seconds: Math.round(seconds) };
}

/** Turns whatever is in localStorage into a shape the board can trust. */
export function normalizeBestScores(raw: unknown): BestScores {
  if (typeof raw !== "object" || raw === null) return { ...EMPTY_BEST_SCORES };
  const record = raw as Record<string, unknown>;
  return {
    "3x3": parseScore(record["3x3"]),
    "4x4": parseScore(record["4x4"]),
  };
}

/** True when `moves` beats the stored record for that difficulty. */
export function beatsBest(scores: BestScores, key: GridKey, moves: number): boolean {
  const current = scores[key];
  return current === null || moves < current.moves;
}

/** Returns a new score table with `score` recorded against `key`. */
export function withBestScore(scores: BestScores, key: GridKey, score: BestScore): BestScores {
  return key === "3x3" ? { ...scores, "3x3": score } : { ...scores, "4x4": score };
}
