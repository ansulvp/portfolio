"use client";

import { createContext, useContext } from "react";
import type { TabId } from "./bookModel";

export interface BookControls {
  /** Index of the page currently face up. */
  current: number;
  /** Tab that owns the current page, for the nav and the index tabs. */
  activeTab: TabId;
  /** True while a turn is mid flight. Inputs ignore requests during one. */
  turning: boolean;
  /** Jump to a page index, riffling if it is more than one away. */
  goTo: (index: number) => void;
  /** Jump by hash fragment or section id. Returns false when unknown. */
  goToId: (id: string) => boolean;
  next: () => void;
  previous: () => void;
}

const BookContext = createContext<BookControls | null>(null);

export const BookProvider = BookContext.Provider;

/**
 * Reads the book controls. Returns null outside a book so shared components can
 * keep working on their own, rather than throwing.
 */
export function useBook(): BookControls | null {
  return useContext(BookContext);
}
