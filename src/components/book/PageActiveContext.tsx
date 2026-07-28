"use client";

import { createContext, useContext } from "react";

/**
 * Tells a page's contents whether their leaf is face up.
 *
 * Scroll triggered entrances cannot work in a book. Every leaf is absolutely
 * positioned at inset 0 of the same container, so an IntersectionObserver
 * reports all ten as intersecting from the first frame, and visibility: hidden
 * does not change that. Without this, every annotation would draw itself while
 * its page was still face down and be finished before anyone saw it.
 *
 * null means there is no book above, for example the 404 route, and consumers
 * should fall back to their own trigger.
 */
const PageActiveContext = createContext<boolean | null>(null);

export const PageActiveProvider = PageActiveContext.Provider;

export function usePageActive(): boolean | null {
  return useContext(PageActiveContext);
}
