/**
 * The bound running order. Page ids double as hash fragments, and they reuse the
 * existing section ids wherever a section survived the conversion intact, so
 * /#projects and the nav's href="#projects" keep pointing at the same place.
 */

export type TabId = "hero" | "projects" | "experience" | "personal" | "minigame" | "credits";

export interface BookPageMeta {
  /** Hash fragment, lookup key, and the value on data-page-id. */
  id: string;
  /** Printed on the tab strip and read out by the live region. */
  label: string;
  /** Which index tab owns this page. Several pages can share one tab. */
  tab: TabId;
  /** Stock the page is printed on, so the chrome can invert over the cream run. */
  tone: "dark" | "light";
}

/**
 * Eleven pages, not the nine first sketched.
 *
 * Off Screen was specified as a single leaf with the film log left and the
 * motifs right, but that spread runs past the fold at 768px tall and badly past
 * it at 375px, and the standing rule is that overflow is answered by splitting
 * rather than by an inner scrollbar. The same arithmetic forced the five film
 * entries apart: three then two, rather than five crushed to 74px each.
 *
 * Splitting at every width rather than only on mobile is deliberate. A page
 * count that changed with the viewport would renumber the printed pagination
 * and break every deep link on a resize.
 */
export const BOOK_PAGES: readonly BookPageMeta[] = [
  { id: "hero", label: "Cover", tab: "hero", tone: "dark" },
  { id: "contents", label: "Contents", tab: "hero", tone: "dark" },
  { id: "projects", label: "Filmography", tab: "projects", tone: "dark" },
  { id: "projects-2", label: "Filmography, cont'd", tab: "projects", tone: "dark" },
  { id: "experience", label: "The Acts", tab: "experience", tone: "dark" },
  { id: "personal", label: "Off Screen", tab: "personal", tone: "light" },
  { id: "personal-2", label: "Now Showing, cont'd", tab: "personal", tone: "light" },
  { id: "motifs", label: "Recurring Motifs", tab: "personal", tone: "light" },
  { id: "statement", label: "Director's Statement", tab: "personal", tone: "light" },
  { id: "minigame", label: "Intermission", tab: "minigame", tone: "dark" },
  { id: "credits", label: "End Credits", tab: "credits", tone: "dark" },
] as const;

export const PAGE_COUNT = BOOK_PAGES.length;

export interface Spread {
  /**
   * The page on the left. null only on the opening spread, which faces the
   * inside front board the way a real book does when you first open it.
   */
  left: number | null;
  /** The page on the right. */
  right: number;
}

/**
 * The pages paired into spreads, which is what the book actually shows.
 *
 * The cover opens alone against the board, and everything after it pairs off:
 * 1|2, 3|4, and so on. That only closes cleanly on an odd page count, which
 * eleven is, and it is why the tone runs line up: both halves of every spread
 * are printed on the same stock, and the change to the cream run happens at a
 * spread boundary rather than across a gutter.
 */
export const SPREADS: readonly Spread[] = (() => {
  const spreads: Spread[] = [{ left: null, right: 0 }];
  for (let index = 1; index < PAGE_COUNT - 1; index += 2) {
    spreads.push({ left: index, right: index + 1 });
  }
  return spreads;
})();

export const SPREAD_COUNT = SPREADS.length;

/** Which spread a page is printed on. */
export function spreadOfPage(index: number): number {
  if (index <= 0) return 0;
  return Math.floor((index + 1) / 2);
}

/** Clamps an arbitrary number into a real spread index. */
export function clampSpread(index: number): number {
  if (Number.isNaN(index)) return 0;
  return Math.min(Math.max(index, 0), SPREAD_COUNT - 1);
}

/**
 * The page a spread should call current when the reader arrives without naming
 * one: the left page, because that is the one you read first.
 */
export function anchorOfSpread(index: number): number {
  const spread = SPREADS[clampSpread(index)];
  return spread.left ?? spread.right;
}

export interface TabMeta {
  id: TabId;
  label: string;
  /** Page index the tab jumps to, which is the first page it owns. */
  target: number;
}

/** One tab per section, in section order, each landing on its first page. */
export const BOOK_TABS: readonly TabMeta[] = [
  { id: "hero", label: "Cover", target: 0 },
  { id: "projects", label: "Work", target: 2 },
  { id: "experience", label: "Experience", target: 4 },
  { id: "personal", label: "Off Screen", target: 5 },
  { id: "minigame", label: "Play", target: 9 },
  { id: "credits", label: "Credits", target: 10 },
] as const;

/** Resolves a hash fragment to a page index. Returns -1 when it matches nothing. */
export function pageIndexFromId(id: string): number {
  return BOOK_PAGES.findIndex((page) => page.id === id);
}

/** Clamps an arbitrary number into a real page index. */
export function clampPage(index: number): number {
  if (Number.isNaN(index)) return 0;
  return Math.min(Math.max(index, 0), PAGE_COUNT - 1);
}

/**
 * The leaves a jump actually turns through, in order, ending on the target.
 *
 * A jump of one is a single turn. Anything further riffles, so travelling from
 * the cover to the credits reads as distance rather than as a cut. Past
 * `maxFlips` the route samples evenly instead of turning every leaf, which
 * keeps a jump across the whole book to roughly half a second.
 */
export function riffleRoute(from: number, to: number, maxFlips: number): number[] {
  const distance = Math.abs(to - from);
  if (distance <= 1) return [to];

  const step = to > from ? 1 : -1;

  if (distance <= maxFlips) {
    const route: number[] = [];
    for (let i = 1; i <= distance; i += 1) route.push(from + step * i);
    return route;
  }

  const route: number[] = [];
  for (let i = 1; i < maxFlips; i += 1) {
    const at = from + step * Math.round((distance * i) / maxFlips);
    if (at === from || at === to) continue;
    if (route[route.length - 1] === at) continue;
    route.push(at);
  }
  route.push(to);
  return route;
}
