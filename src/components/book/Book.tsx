"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  animate,
  useMotionValue,
  type AnimationPlaybackControls,
} from "framer-motion";
import Nav from "@/components/layout/Nav";
import { cn } from "@/lib/utils";
import { BookProvider, type BookControls } from "./BookContext";
import BookPage, { type PageRole, type TurnMode } from "./BookPage";
import EdgeTabs from "./EdgeTabs";
import PageCorners from "./PageCorners";
import PageNumber from "./PageNumber";
import {
  BOOK_PAGES,
  PAGE_COUNT,
  SPREADS,
  SPREAD_COUNT,
  anchorOfSpread,
  clampPage,
  pageIndexFromId,
  riffleRoute,
  spreadOfPage,
} from "./bookModel";

/** A turn the reader did not drag. Long enough to read as paper with weight. */
const TURN_MS = 900;
/** Closing the last of a turn the reader let go of, at full travel. */
const SETTLE_MS = 620;
/** The reduced motion substitute: a crossfade, no movement. */
const REDUCED_MS = 200;
/** Intermediate sheets during a jump, fast enough to read as a riffle. */
const RIFFLE_MS = 200;
/** Ceiling on riffle length, so cover to credits stays watchable. */
const MAX_FLIPS = 3;
/** Wheel travel worth one whole turn. Four notches of a mouse. */
const WHEEL_SPAN = 360;
/** Quiet time that ends a wheel gesture. Long enough to outlast trackpad gaps. */
const GESTURE_IDLE_MS = 160;
/** After a sheet lands, the pause before the next gesture can pick one up. */
const COMMIT_LOCKOUT_MS = 420;
/** Let go past this much of the turn and the sheet goes over on its own. */
const COMMIT_AT = 0.28;
/** A short fast swipe counts as a flick even if it never got far. */
const FLICK_VELOCITY = 0.4;
const FLICK_DISTANCE = 40;

/** The sheet resists, tips past the balance point, then falls onto the far half. */
const EASE_OVER: [number, number, number, number] = [0.38, 0.01, 0.36, 1];
/** Its mirror, for a sheet coming back the way it went. */
const EASE_BACK: [number, number, number, number] = [0.64, 0, 0.62, 0.99];

interface TurnState {
  /** The lower of the two spreads a turn is between. Travel 0 shows this one. */
  from: number;
  /** The higher. Travel 1 shows this one. */
  to: number;
  direction: "forward" | "backward";
  /** An intermediate sheet of a riffle, drawn without the shading. */
  fast: boolean;
}

interface DragState {
  active: boolean;
  direction: "forward" | "backward";
  /** Spread the gesture started on, and the one it is heading for. */
  from: number;
  to: number;
  /** Gesture travel in the drag's own direction, in px. */
  offset: number;
  /** Gesture px worth one whole turn, which differs by input. */
  span: number;
  /** True once this gesture has spent its one sheet. */
  spent: boolean;
}

const IDLE_DRAG: DragState = {
  active: false,
  direction: "forward",
  from: 0,
  to: 0,
  offset: 0,
  span: WHEEL_SPAN,
  spent: false,
};

interface BookProps {
  /** Page content in BOOK_PAGES order. Length must match. */
  pages: React.ReactNode[];
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
}

/**
 * The book controller.
 *
 * The unit of navigation is the spread, not the page: the book is open, two
 * pages are showing, and a turn moves the one sheet between them. Below the
 * breakpoint where two pages stop being readable it falls back to one page at a
 * time, and then every page is its own spread, which is why the same controller
 * drives both without branching anywhere except the geometry.
 *
 * The turn is not a transition that plays at you. `travel` is a motion value the
 * wheel and the finger write to directly, so a half turned sheet stands where
 * you left it and falls the way you push it. The arrow keys, the nav and the
 * tabs drive the same value on a timer instead.
 */
export default function Book({ pages }: BookProps) {
  /** Index into the spread list: which two pages are open. */
  const [spread, setSpread] = useState(0);
  /** The page the URL, the pagination and the nav are pointed at. */
  const [current, setCurrent] = useState(0);
  const [turn, setTurn] = useState<TurnState | null>(null);
  const [wide, setWide] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  // False until the first effects have run, which is also when a hashed URL has
  // been resolved. Published on the DOM so a test can wait for the book to be
  // genuinely at rest rather than sampling it mid turn.
  const [ready, setReady] = useState(false);
  // True once the post turn style sweep has actually run.
  const [cleaned, setCleaned] = useState(true);

  /**
   * How far the sheet has swung: 0 lying flat on the right half of the lower
   * spread, 1 lying flat on the left half of the higher one.
   *
   * A motion value rather than state, on purpose. The sheet has to follow the
   * wheel frame by frame, and re-rendering eleven mounted pages at 60fps to
   * move two transforms would cost far more than the animation is worth.
   */
  const travel = useMotionValue(0);

  const stageRef = useRef<HTMLElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Mirror the state so navigation can read it without a stale closure and
  // without running side effects inside a state updater.
  const spreadRef = useRef(0);
  const turnRef = useRef<TurnState | null>(null);
  const dragRef = useRef<DragState>({ ...IDLE_DRAG });
  // True while a timed animation owns the sheet, which is the one state no
  // input may interrupt: a half applied override would strand travel.
  const busyRef = useRef(false);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const gestureTimerRef = useRef(0);
  const lockedUntilRef = useRef(0);
  const durationRef = useRef(TURN_MS);
  // Only a turn the reader asked for moves focus. Landing on a deep link should
  // not yank focus out of wherever the browser put it.
  const focusOnLandingRef = useRef(false);

  const setPageRef = useCallback((index: number) => {
    return (element: HTMLDivElement | null) => {
      pageRefs.current[index] = element;
    };
  }, []);

  // Two pages side by side need room to still be pages. Below this the book
  // opens one page at a time, the way any reader does on a phone.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const apply = () => setWide(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  // Read directly rather than through Framer's hook. Framer reports its own
  // reducedMotion config, which is "never" by default, so the hook can say no
  // while the operating system is plainly saying yes.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  const mode: TurnMode = reduced ? "fade" : wide ? "rotate" : "slide";

  useEffect(() => {
    durationRef.current = reduced ? REDUCED_MS : TURN_MS;
  }, [reduced]);

  /**
   * The open spreads, which are the pairs when the book is open wide and one
   * page each when it is not. Same shape either way, so everything downstream
   * of here is written once.
   */
  const spreads = useMemo(() => {
    if (wide) return SPREADS;
    return BOOK_PAGES.map((_, index) => ({ left: null, right: index }));
  }, [wide]);

  const spreadCount = wide ? SPREAD_COUNT : PAGE_COUNT;

  const spreadOf = useCallback(
    (page: number) => (wide ? spreadOfPage(page) : clampPage(page)),
    [wide],
  );

  const anchorOf = useCallback(
    (index: number) => {
      if (wide) return anchorOfSpread(index);
      return clampPage(index);
    },
    [wide],
  );

  // Reopening at the same page when the book changes shape. Without this a
  // resize past the breakpoint would leave the spread index pointing at a
  // different part of the book entirely.
  useEffect(() => {
    const at = spreadOf(current);
    spreadRef.current = at;
    setSpread(at);
  }, [spreadOf, current]);

  /** Strips the inline styles Framer leaves on a page that has landed. */
  const clearPageStyles = useCallback((index: number) => {
    const element = pageRefs.current[index];
    if (!element) return;
    element.style.removeProperty("transform");
    element.style.removeProperty("transform-origin");
    element.style.removeProperty("backface-visibility");
    element.style.removeProperty("will-change");
    // Under reduced motion the outgoing page lands at opacity 0. Left inline it
    // would still be invisible the next time it came round.
    element.style.removeProperty("opacity");
  }, []);

  const clearAllStyles = useCallback(() => {
    for (let index = 0; index < pageRefs.current.length; index += 1) {
      clearPageStyles(index);
    }
  }, [clearPageStyles]);

  const announceLanding = useCallback((page: number) => {
    setAnnouncement(`Page ${page + 1} of ${PAGE_COUNT}, ${BOOK_PAGES[page].label}`);
  }, []);

  const pushHistory = useCallback((page: number) => {
    window.history.pushState({ page }, "", `#${BOOK_PAGES[page].id}`);
  }, []);

  /** Moves focus to the heading of whatever page just landed. */
  const focusLandedHeading = useCallback((page: number) => {
    const element = pageRefs.current[page];
    const heading = element?.querySelector<HTMLElement>("h1, h2");
    if (!heading) return;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }, []);

  /**
   * Puts a turn on stage and parks the sheet at its starting side. Forward it
   * starts flat on the right half, backward it starts flat on the left, so a
   * backward turn lifts the page that is already there rather than dealing a
   * new one on top of it.
   */
  const stage = useCallback(
    (from: number, to: number, fast: boolean): TurnState => {
      const forward = to > from;
      const state: TurnState = {
        from: forward ? from : to,
        to: forward ? to : from,
        direction: forward ? "forward" : "backward",
        fast,
      };
      travel.set(forward ? 0 : 1);
      turnRef.current = state;
      setTurn(state);
      return state;
    },
    [travel],
  );

  /**
   * Ends a turn on `landed`.
   *
   * Deliberately does not reset `travel`. The sheet is still bound to it for one
   * more render, so writing 0 here would fling a page that had just come to rest
   * back across the gutter for a frame. The sweep resets it once nothing is
   * reading it any more.
   */
  const land = useCallback(
    (landedSpread: number, landedPage: number) => {
      turnRef.current = null;
      spreadRef.current = landedSpread;
      setTurn(null);
      setSpread(landedSpread);
      setCurrent(landedPage);
    },
    [],
  );

  /** One sheet of a timed turn, start to finish. */
  const runLeg = useCallback(
    async (from: number, to: number, ms: number, fast: boolean) => {
      const state = stage(from, to, fast);
      // Let React commit the staged pages before driving them, so the opening
      // frames of the turn are rendered rather than jumped over.
      await nextFrame();

      const forward = state.direction === "forward";
      const controls = animate(travel, forward ? 1 : 0, {
        duration: ms / 1000,
        ease: forward ? EASE_OVER : EASE_BACK,
      });
      animationRef.current = controls;
      await controls;
      animationRef.current = null;
      land(to, anchorOf(to));
    },
    [anchorOf, land, stage, travel],
  );

  const runRoute = useCallback(
    async (targetSpread: number, targetPage: number) => {
      busyRef.current = true;
      const route = riffleRoute(spreadRef.current, targetSpread, MAX_FLIPS);
      for (let index = 0; index < route.length; index += 1) {
        // Only the last sheet runs at full weight. The rest riffle past.
        const last = index === route.length - 1;
        await runLeg(
          spreadRef.current,
          route[index],
          last ? durationRef.current : RIFFLE_MS,
          !last,
        );
      }
      busyRef.current = false;
      lockedUntilRef.current = performance.now() + COMMIT_LOCKOUT_MS;

      // The reader asked for a page, so land on that one rather than on
      // whichever half of the spread the turn would have chosen.
      setCurrent(targetPage);
      announceLanding(targetPage);
      if (focusOnLandingRef.current) {
        focusOnLandingRef.current = false;
        focusLandedHeading(targetPage);
      }
    },
    [announceLanding, focusLandedHeading, runLeg],
  );

  const goTo = useCallback(
    (target: number, fromHistory = false) => {
      if (busyRef.current || dragRef.current.active) return;
      const page = clampPage(target);
      const targetSpread = spreadOf(page);

      if (!fromHistory) {
        // One entry per jump, so the back button walks the reader's actual
        // route rather than every sheet a riffle passed through.
        pushHistory(page);
      }

      // Already open at that spread: the reader asked for a page that is on
      // screen, so point at it rather than turning to where it already is.
      if (targetSpread === spreadRef.current) {
        setCurrent(page);
        announceLanding(page);
        return;
      }

      focusOnLandingRef.current = true;
      void runRoute(targetSpread, page);
    },
    [announceLanding, pushHistory, runRoute, spreadOf],
  );

  const goToId = useCallback(
    (id: string) => {
      const index = pageIndexFromId(id);
      if (index < 0) return false;
      goTo(index);
      return true;
    },
    [goTo],
  );

  /** Steps one whole sheet, which is one spread, not one page. */
  const step = useCallback(
    (delta: 1 | -1) => {
      if (busyRef.current || dragRef.current.active) return;
      const targetSpread = spreadRef.current + delta;
      if (targetSpread < 0 || targetSpread >= spreadCount) return;
      const page = anchorOf(targetSpread);
      pushHistory(page);
      focusOnLandingRef.current = true;
      void runRoute(targetSpread, page);
    },
    [anchorOf, pushHistory, runRoute, spreadCount],
  );

  const next = useCallback(() => step(1), [step]);
  const previous = useCallback(() => step(-1), [step]);

  /* ----------------------------------------------------------------------- */
  /* The dragged turn                                                         */
  /* ----------------------------------------------------------------------- */

  /** Picks a sheet up. Returns false when there is nothing there to pick up. */
  const beginDrag = useCallback(
    (direction: "forward" | "backward", span: number) => {
      if (busyRef.current) return false;
      if (performance.now() < lockedUntilRef.current) return false;

      const from = spreadRef.current;
      const to = direction === "forward" ? from + 1 : from - 1;
      if (to < 0 || to >= spreadCount) return false;

      stage(from, to, false);
      dragRef.current = { active: true, direction, from, to, offset: 0, span, spent: false };
      return true;
    },
    [spreadCount, stage],
  );

  /** Maps gesture travel onto sheet travel, which runs the other way going back. */
  const dragTo = useCallback(
    (offset: number) => {
      const drag = dragRef.current;
      const fraction = Math.min(Math.max(offset / drag.span, 0), 1);
      travel.set(drag.direction === "forward" ? fraction : 1 - fraction);
    },
    [travel],
  );

  /** How much of the turn the gesture has covered, whichever way it runs. */
  const dragProgress = useCallback(() => {
    const value = travel.get();
    return dragRef.current.direction === "forward" ? value : 1 - value;
  }, [travel]);

  /** The sheet went all the way over inside the gesture. Nothing left to animate. */
  const commitDrag = useCallback(() => {
    const drag = dragRef.current;
    drag.spent = true;
    travel.set(drag.direction === "forward" ? 1 : 0);
    const page = anchorOf(drag.to);
    land(drag.to, page);
    pushHistory(page);
    announceLanding(page);
    lockedUntilRef.current = performance.now() + COMMIT_LOCKOUT_MS;
  }, [anchorOf, announceLanding, land, pushHistory, travel]);

  /** The reader let go part way. The sheet falls whichever way it was leaning. */
  const settleDrag = useCallback(
    async (complete: boolean) => {
      const drag = dragRef.current;
      drag.active = false;
      if (drag.spent) return;

      busyRef.current = true;
      const forward = drag.direction === "forward";
      const target = complete === forward ? 1 : 0;
      // Only the distance still to cover, so a sheet let go standing upright
      // does not take as long to drop as one nudged off the paper.
      const remaining = Math.abs(target - travel.get());

      const controls = animate(travel, target, {
        duration: Math.max(0.16, (SETTLE_MS / 1000) * remaining),
        ease: complete ? EASE_OVER : EASE_BACK,
      });
      animationRef.current = controls;
      await controls;
      animationRef.current = null;
      busyRef.current = false;

      const landedSpread = complete ? drag.to : drag.from;
      const page = anchorOf(landedSpread);
      land(landedSpread, page);
      if (complete) {
        pushHistory(page);
        announceLanding(page);
        lockedUntilRef.current = performance.now() + COMMIT_LOCKOUT_MS;
      }
    },
    [anchorOf, announceLanding, land, pushHistory, travel],
  );

  const endGesture = useCallback(() => {
    const drag = dragRef.current;
    if (!drag.active) return;
    if (drag.spent) {
      drag.active = false;
      return;
    }
    void settleDrag(dragProgress() >= COMMIT_AT);
  }, [dragProgress, settleDrag]);

  /**
   * A wheel has no end event, so the end of a gesture is inferred from quiet.
   * Every event pushes the deadline out, which is also what keeps one long
   * trackpad flick worth exactly one sheet rather than five.
   */
  const scheduleGestureEnd = useCallback(() => {
    if (gestureTimerRef.current) window.clearTimeout(gestureTimerRef.current);
    gestureTimerRef.current = window.setTimeout(() => {
      gestureTimerRef.current = 0;
      endGesture();
    }, GESTURE_IDLE_MS);
  }, [endGesture]);

  /** Drops a half turned sheet back where it came from, with no animation. */
  const abandonDrag = useCallback(() => {
    const drag = dragRef.current;
    drag.active = false;
    land(drag.from, anchorOf(drag.from));
  }, [anchorOf, land]);

  // Second pass once the book is settled, after the render that drops the motion
  // bindings. Framer writes styles imperatively, so clearing them during the
  // landing is not on its own enough to guarantee transform: none.
  useEffect(() => {
    if (turn !== null) {
      setCleaned(false);
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      clearAllStyles();
      travel.set(0);
      setCleaned(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [turn, clearAllStyles, travel]);

  // A hashed URL opens straight to its spread, with no turn played. Runs once,
  // after the first paint, so the markup the crawler gets is always the book
  // from page one.
  useEffect(() => {
    const index = pageIndexFromId(window.location.hash.slice(1));
    if (index > 0) setCurrent(index);
    window.history.replaceState({ page: Math.max(index, 0) }, "", window.location.hash || undefined);
    setReady(true);
  }, []);

  useEffect(() => {
    return () => {
      animationRef.current?.stop();
      if (gestureTimerRef.current) window.clearTimeout(gestureTimerRef.current);
    };
  }, []);

  // Back and forward turn pages.
  useEffect(() => {
    const onPopState = () => {
      const index = pageIndexFromId(window.location.hash.slice(1));
      goTo(index < 0 ? 0 : index, true);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [goTo]);

  // Keyboard: arrows turn, Home and End go to the covers.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // dnd-kit's keyboard sensor claims the arrows while a tile is lifted, and
      // it calls preventDefault on the tile before this ever sees them.
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      // An open modal owns the keyboard until it closes.
      if (document.querySelector('[role="dialog"]')) return;

      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (target.isContentEditable) return;
      }

      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          next();
          break;
        case "ArrowLeft":
          event.preventDefault();
          previous();
          break;
        case "Home":
          event.preventDefault();
          goTo(0);
          break;
        case "End":
          event.preventDefault();
          goTo(PAGE_COUNT - 1);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, next, previous]);

  // The wheel drives the sheet directly. Scroll a little and it stands part way
  // up and waits there; keep going and it goes over; scroll back and it lies
  // down again on the half it came from.
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      // The open modal is the one thing left on the page that genuinely
      // scrolls, so the wheel belongs to it while it is up.
      const target = event.target;
      if (target instanceof Element && target.closest('[role="dialog"]')) return;

      // Nothing else scrolls, so the default is always wrong here.
      event.preventDefault();
      if (busyRef.current) return;

      const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (delta === 0) return;

      if (!dragRef.current.active) {
        if (Math.abs(delta) < 2) return;
        if (!beginDrag(delta > 0 ? "forward" : "backward", WHEEL_SPAN)) return;
      }
      scheduleGestureEnd();

      const drag = dragRef.current;
      if (drag.spent) return;

      drag.offset += drag.direction === "forward" ? delta : -delta;
      if (drag.offset <= 0) {
        // Pulled back past where the sheet was picked up. Let go of it here so
        // the next event in this gesture can pick up the one on the other side.
        abandonDrag();
        return;
      }
      if (drag.offset >= drag.span) {
        commitDrag();
        return;
      }
      dragTo(drag.offset);
    };

    // Bound to the window rather than the book, so a wheel over the tab strip
    // or the nav bar turns the page instead of doing nothing.
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [abandonDrag, beginDrag, commitDrag, dragTo, scheduleGestureEnd]);

  // Touch, the same gesture with a real end event. Hand rolled rather than a
  // Framer drag: a drag layer over the book would have to sit above the pages to
  // receive the gesture, and that would block every tap meant for a poster or a
  // puzzle tile underneath it.
  //
  // Bound to the window, not the book. A turn puts pointer-events: none on the
  // pages, and the finger has to keep being heard through the whole turn.
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let span = WHEEL_SPAN;
    let tracking = false;
    let engaged = false;

    const onTouchStart = (event: TouchEvent) => {
      tracking = false;
      engaged = false;
      if (event.touches.length !== 1 || busyRef.current) return;

      const target = event.target;
      // The puzzle owns horizontal gestures inside its own board, and an open
      // modal owns everything inside itself.
      if (
        target instanceof Element &&
        target.closest('[role="dialog"], [data-grid], [data-testid="puzzle-tile"]')
      ) {
        return;
      }

      const touch = event.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = event.timeStamp;
      // A finger crosses less ground than a wheel, and the narrower the screen
      // the shorter the swipe that should read as a whole sheet.
      span = Math.min(Math.max(window.innerWidth * 0.62, 140), 340);
      tracking = true;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!tracking || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      if (!engaged) {
        // Wait until the gesture is plainly horizontal before taking it.
        if (Math.abs(dx) < 12 || Math.abs(dx) <= Math.abs(dy)) return;
        if (!beginDrag(dx < 0 ? "forward" : "backward", span)) {
          tracking = false;
          return;
        }
        engaged = true;
      }

      const drag = dragRef.current;
      if (drag.spent) return;

      drag.offset = drag.direction === "forward" ? -dx : dx;
      if (drag.offset >= drag.span) {
        commitDrag();
        return;
      }
      dragTo(drag.offset);
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      if (!engaged) return;
      engaged = false;

      const drag = dragRef.current;
      if (!drag.active) return;
      if (drag.spent) {
        drag.active = false;
        return;
      }

      const elapsed = Math.max(event.timeStamp - startTime, 1);
      const flicked =
        drag.offset > FLICK_DISTANCE && drag.offset / elapsed > FLICK_VELOCITY;
      void settleDrag(flicked || dragProgress() >= COMMIT_AT);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [beginDrag, commitDrag, dragProgress, dragTo, settleDrag]);

  // In page anchors turn instead of jumping. One delegated listener covers the
  // hero CTA, the contents lines, and the back cover link without any of them
  // needing to know a book exists.
  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      const href = anchor?.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      const index = pageIndexFromId(href.slice(1));
      if (index < 0) return;

      event.preventDefault();
      goTo(index);
    };

    element.addEventListener("click", onClick);
    return () => element.removeEventListener("click", onClick);
  }, [goTo]);

  /**
   * Which slot each page occupies this frame.
   *
   * Outside a turn it is just the open spread. During one, the sheet between the
   * two spreads is split into the face going away and the face arriving, and the
   * two outer pages stay put underneath.
   */
  const roles = useMemo(() => {
    const map = new Map<number, PageRole>();
    // Clamped against this shape's own list, not the paired one. Single page
    // mode has one entry per page, so a book clamped to the pair count would
    // stop dead half way through and show the wrong page for everything after.
    const open = spreads[Math.min(Math.max(spread, 0), spreads.length - 1)];

    if (turn === null) {
      if (open.left !== null) map.set(open.left, "left");
      map.set(open.right, "right");
      return map;
    }

    const lower = spreads[turn.from];
    const upper = spreads[turn.to];
    if (lower.left !== null) map.set(lower.left, "left");
    map.set(lower.right, "leaf-front");
    if (upper.left !== null) map.set(upper.left, "leaf-back");
    map.set(upper.right, "right");
    return map;
  }, [spread, spreads, turn]);

  const controls = useMemo<BookControls>(
    () => ({
      current,
      activeTab: BOOK_PAGES[current].tab,
      turning: turn !== null,
      goTo,
      goToId,
      next,
      previous,
    }),
    [current, turn, goTo, goToId, next, previous],
  );

  const tone = BOOK_PAGES[current].tone;
  const atStart = spread === 0;
  const atEnd = spread === spreadCount - 1;

  return (
    <BookProvider value={controls}>
      <Nav />

      <main
        ref={stageRef}
        data-book-state={ready && turn === null && cleaned ? "ready" : "turning"}
        data-book-shape={wide ? "spread" : "single"}
        // Black, not ink. The pages are ink, and a book has to sit on something
        // darker than the paper or there is no book, just text in a window.
        className="fixed inset-x-0 top-14 bottom-0 z-0 flex flex-col items-center justify-center gap-2 overflow-hidden bg-black sm:top-16"
      >
        {/*
          The book itself. Held to the proportions of an open volume so the two
          halves stay page shaped, and sized off the stage rather than the window
          so it never runs under the nav bar.

          Perspective lives here rather than on a sheet, so a page can swing
          without needing a 3D context of its own when it is at rest. Note that
          perspective makes this element the containing block for any fixed
          positioned descendant, exactly as a transform would, which is why
          ProjectModal portals out to the body instead of rendering in place.
        */}
        <div
          data-testid="book"
          className={cn(
            "relative",
            wide
              // 1.42 across the open spread, so each half is a 0.71 portrait
              // page. Squarer halves would be wider than they are tall, which
              // is not a shape any book is printed in, and the copy has to run
              // down a page rather than across one now.
              // The wider inset only applies where the index tabs render. Below
              // that they are hidden and the margin they need is pure loss: on a
              // short window the book is width bound, so those pixels come
              // straight back off the height of every page.
              ? cn(
                  "aspect-[1.42] outline outline-white/[0.07]",
                  "w-[min(100%-2rem,calc((100dvh-8.5rem)*1.42))]",
                  "lg:w-[min(100%-7rem,calc((100dvh-8.5rem)*1.42))]",
                )
              : "h-full w-full",
            turn ? "pointer-events-none" : null,
          )}
          style={wide ? { perspective: "clamp(2400px, 240vw, 5200px)" } : undefined}
        >
          {/* The board the cover opens against, and the stack under it. */}
          {wide ? <BookBoard tone={tone} /> : null}

          {BOOK_PAGES.map((meta, index) => (
            <BookPage
              key={meta.id}
              ref={setPageRef(index)}
              pageId={meta.id}
              index={index}
              tone={meta.tone}
              role={roles.get(index) ?? null}
              spread={wide}
              mode={mode}
              isCurrent={index === current}
              travel={travel}
              fast={turn?.fast === true}
              turning={turn !== null}
            >
              {pages[index]}
            </BookPage>
          ))}

          {/*
            The gutter: where the paper turns down into the binding. Three flat
            bands rather than a gradient, narrow enough that the two halves still
            read as one open sheet of paper instead of two panels with a gap.
          */}
          {wide ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[18px] -translate-x-1/2"
            >
              <span className="absolute inset-y-0 left-0 w-[7px] bg-black/12" />
              <span className="absolute inset-y-0 right-0 w-[7px] bg-black/12" />
              <span className="absolute inset-y-0 left-1/2 w-[4px] -translate-x-1/2 bg-black/40" />
            </div>
          ) : null}

          <PageCorners atStart={atStart} atEnd={atEnd} tone={tone} />
        </div>

        {/*
          Chrome, kept off the paper. The pagination used to sit in the middle of
          the spread, which put it right where the gutter is, and the tabs used
          to sit on the right hand page on top of the copy.
        */}
        <div
          className={cn(
            "shrink-0 transition-opacity duration-200",
            turn ? "opacity-0" : "opacity-100",
          )}
        >
          <PageNumber index={current} />
        </div>

        <EdgeTabs />
      </main>

      <p aria-live="polite" role="status" className="sr-only">
        {announcement}
      </p>
    </BookProvider>
  );
}

/**
 * The inside front board and the thickness of the paper.
 *
 * The board sits behind the left half, so the cover has something to be open
 * against on the first spread instead of a hole. The stack rules on the outer
 * edges are what stop the book reading as two rectangles: a bound volume is a
 * solid object, and you can see how much of it is still to come.
 */
const STACK = [0.22, 0.16, 0.11, 0.07, 0.04];

function BookBoard({ tone }: { tone: "dark" | "light" }) {
  const paper = tone === "dark" ? "bg-ink" : "bg-screen";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      {/* What the cover opens against on the first spread, so the left half is
          board rather than a hole in the middle of the desk. */}
      <div className={cn("absolute inset-0", paper)} />

      {/*
        The thickness of the book: the pages still to come on the right, the ones
        already read on the left. Drawn just outside the top sheet on each side,
        each rule a shade fainter than the last, which is the whole reason the
        thing reads as a bound object and not as two lit rectangles.
      */}
      {(["left", "right"] as const).map((side) => (
        <div
          key={side}
          className={cn(
            "absolute inset-y-[6px] flex w-[10px] flex-col",
            side === "left" ? "-left-[10px] flex-row-reverse" : "-right-[10px] flex-row",
          )}
        >
          {STACK.map((strength) => (
            <span
              key={strength}
              className={cn("block h-full w-[2px]", paper)}
              style={{ opacity: strength * 4 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export { PAGE_COUNT };
