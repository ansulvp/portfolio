import { Page, expect } from '@playwright/test';

export const SELECTORS = {
  navbar: 'nav[aria-label="Main Navigation"], nav.fixed, nav',
  navLinks: {
    hero: 'nav a[href="#hero"]',
    projects: 'nav a[href="#projects"]',
    experience: 'nav a[href="#experience"]',
    personal: 'nav a[href="#personal"]',
    minigame: 'nav a[href="#minigame"]',
  },
  hero: {
    section: '#hero',
    kicker: 'text="A KENNESAW STATE PRODUCTION"',
    // The exact-text engine only reads an element's own contiguous text nodes.
    // The h1 is split per word for the title sequence and the subtitle has
    // "heart" in its own span for the circle, so both need a container match.
    headline: '#hero h1:has-text("ANSUL PATEL")',
    subtitle: '#hero p:has-text("Finance by day. Film by heart.")',
    statusBadge: 'text="Now showing: Sophomore year"',
    // Scoped to the hero: the nav carries its own #projects and mailto links,
    // both required by the contract, so a page wide selector is ambiguous.
    viewWorkCTA: '#hero a[href="#projects"]',
    contactCTA: '#hero a[href^="mailto:"]',
    // Scoped to the leaf: the contents page lists every reel by name, so the
    // bare marker text now appears twice in the book.
    reelMarker: '#hero >> text="REEL 01"',
    annotationHeart: '[data-annotation="heart-circle"]',
    annotationArrow: '[data-annotation="start-here-arrow"]',
  },
  projects: {
    section: '#projects',
    reelMarker: '#projects >> text="REEL 02"',
    kicker: 'text="THE FILMOGRAPHY"',
    cards: '[data-testid="project-card"], .project-card',
    modal: '[role="dialog"], [data-testid="project-modal"]',
    modalClose: 'button[aria-label="Close modal"], [data-testid="close-modal"]',
  },
  experience: {
    section: '#experience',
    reelMarker: '#experience >> text="REEL 03"',
    act1: 'text="ACT I"',
    act2: 'text="ACT II"',
    act3: 'text="ACT III"',
    // The footer press kit link points at the same file, so scope to the section.
    resumeButton: '#experience a[href$="resume.pdf"]',
  },
  personal: {
    section: '#personal',
    reelMarker: '#personal >> text="REEL 04"',
    filmLog: '[data-testid="film-log"], .film-log',
    scrapbookCards: '[data-testid="scrapbook-card"], .scrapbook-card',
    directorsStatement: '[data-testid="directors-statement"]',
  },
  minigame: {
    section: '#minigame',
    reelMarker: '#minigame >> text="REEL 05"',
    grid3x3: '[data-grid="3x3"]',
    grid4x4: '[data-grid="4x4"]',
    toggle4x4: 'button:has-text("Director\'s Cut"), [data-testid="mode-toggle"]',
    moveCounter: '[data-testid="move-counter"]',
    timerDisplay: '[data-testid="timer-display"]',
    winOverlay: '[data-testid="win-overlay"]',
    playAgainButton: 'button:has-text("Play again")',
    puzzleTile: '[data-testid="puzzle-tile"], .puzzle-tile',
  },
  footer: {
    section: 'footer',
    creditsSignoff: 'text="Written, produced, and lived by ANSUL PATEL."',
    location: 'text="Shot on location in Kennesaw, Georgia."',
    // The nav wordmark also targets #hero, so this stays scoped to the footer.
    backToTop: 'footer a[href="#hero"]',
  },
  book: {
    main: 'main[data-book-state="ready"]',
    currentLeaf: '[data-page-id][data-current="true"]',
  },
};

/** Leaf ids in running order, for tests that walk the whole book. */
export const LEAF_IDS = [
  'hero',
  'contents',
  'projects',
  'projects-2',
  'experience',
  'personal',
  'personal-2',
  'motifs',
  'statement',
  'minigame',
  'credits',
];

/**
 * Waits until the book is at rest: hydrated, any hash resolved, every leg of a
 * turn finished, and the post turn transform sweep run.
 */
export async function settled(page: Page): Promise<void> {
  // Explicit, because this waits on real animation rather than on a request. A
  // jump riffles through up to three leaves before the one you asked for, and
  // the 375px project runs at deviceScaleFactor 3, so the tests that resize it
  // to 1920x1080 composite roughly five times the pixels of any real screen.
  await expect(page.locator(SELECTORS.book.main)).toHaveCount(1, { timeout: 15000 });
}

/**
 * Opens a leaf by its hash and waits for the book to settle.
 *
 * The site does not scroll any more, so scrollIntoViewIfNeeded cannot bring a
 * section into view: only the face up leaf renders at all. A deep link lands
 * on the page with no turn played, which is the cheapest way for a test to get
 * somewhere specific.
 */
export async function openLeaf(page: Page, id: string): Promise<void> {
  await page.goto(`/#${id}`);
  await settled(page);
  await expect(page.locator(`[data-page-id="${id}"]`)).toHaveAttribute('data-current', 'true');
}

/** The id of the leaf currently face up. */
export async function currentLeaf(page: Page): Promise<string | null> {
  return page.locator(SELECTORS.book.currentLeaf).getAttribute('data-page-id');
}

export const BANNED_WORDS = [
  'delve',
  'seamless',
  'leverage',
  'passionate',
  'unlock',
  'elevate',
];

/**
 * Reads the copy of the whole book, not just the page on show.
 *
 * Every leaf stays mounted but only the face up one renders, and innerText
 * reports rendered text only, so it would quietly check one page in eleven.
 * textContent sees all of them.
 */
async function bookText(page: Page): Promise<string> {
  return page.evaluate(() => document.body.textContent || '');
}

export async function checkBannedWordsOnPage(page: Page): Promise<string[]> {
  const pageText = await bookText(page);
  const foundBanned: string[] = [];

  for (const word of BANNED_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    if (regex.test(pageText)) {
      foundBanned.push(word);
    }
  }

  // Also check for "journey" as career noun (e.g. "my journey", "career journey")
  if (/\b(my|career|professional)\s+journey\b/i.test(pageText)) {
    foundBanned.push('journey (as career noun)');
  }

  return foundBanned;
}

export async function checkNoEmDashesOnPage(page: Page): Promise<boolean> {
  const pageText = await bookText(page);
  // Escaped rather than literal: a repo wide grep for the character should not
  // trip over the check that exists to forbid it.
  return !pageText.includes("\u2014");
}
