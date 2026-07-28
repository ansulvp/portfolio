import { test, expect, type Page } from '@playwright/test';

/**
 * Tier 5: the flipbook conversion.
 *
 * These cover the navigation model itself: the turn, the inputs, the URL, and
 * the two invariants the conversion is most likely to break, which are that a
 * settled leaf carries no transform and that no page ever scrolls.
 */

const PAGE_IDS = [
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
 * Waits until the book is genuinely at rest.
 *
 * The controller publishes "ready" only once it has hydrated, resolved any
 * hash in the URL, finished every leg of a turn, and run its transform sweep.
 * Polling data-turning instead would pass in the gap between an input landing
 * and the turn starting, and would sample the page mid rotation.
 */
async function settled(page: Page) {
  // Explicit, because this waits on real animation rather than on a request:
  // a jump riffles through up to three leaves before the one you asked for.
  await expect(page.locator('main[data-book-state="ready"]')).toHaveCount(1, { timeout: 15000 });
}

async function currentPageId(page: Page): Promise<string> {
  return page.locator('[data-page-id][data-current="true"]').getAttribute('data-page-id') as Promise<string>;
}

test.describe('Flipbook navigation', () => {
  test('every leaf is mounted, exactly one is face up, and the rest are inert', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    await expect(page.locator('[data-page-id]')).toHaveCount(PAGE_IDS.length);
    await expect(page.locator('[data-page-id][data-current="true"]')).toHaveCount(1);
    expect(await currentPageId(page)).toBe('hero');

    // Mounted but out of the accessibility tree, so the copy is still in the
    // markup for crawlers while being unreachable by tab or screen reader.
    const hidden = await page.evaluate((ids) => {
      return ids.slice(1).map((id) => {
        const element = document.querySelector(`[data-page-id="${id}"]`) as HTMLElement;
        return {
          id,
          inert: element.hasAttribute('inert'),
          ariaHidden: element.getAttribute('aria-hidden'),
          visibility: getComputedStyle(element).visibility,
          hasText: (element.textContent || '').trim().length > 0,
        };
      });
    }, PAGE_IDS);

    for (const leaf of hidden) {
      expect(leaf.inert, `${leaf.id} inert`).toBe(true);
      expect(leaf.ariaHidden, `${leaf.id} aria-hidden`).toBe('true');
      expect(leaf.visibility, `${leaf.id} visibility`).toBe('hidden');
      expect(leaf.hasText, `${leaf.id} still carries its copy`).toBe(true);
    }
  });

  test('a settled leaf carries no transform and no will-change', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    // Turn forward, then back, so both directions have run on this leaf.
    await page.keyboard.press('ArrowRight');
    await settled(page);
    await page.keyboard.press('ArrowLeft');
    await settled(page);
    await page.keyboard.press('ArrowRight');
    await settled(page);

    const styles = await page.evaluate((ids) =>
      ids.map((id) => {
        const element = document.querySelector(`[data-page-id="${id}"]`) as HTMLElement;
        const computed = getComputedStyle(element);
        return {
          id,
          transform: computed.transform,
          willChange: computed.willChange,
          inlineTransform: element.style.transform,
        };
      }),
    PAGE_IDS);

    for (const leaf of styles) {
      // A transformed ancestor would become the containing block for the
      // project modal and would move the coordinates dnd-kit measures against.
      expect(leaf.transform, `${leaf.id} transform`).toBe('none');
      expect(leaf.willChange, `${leaf.id} will-change`).toBe('auto');
      // Either no inline declaration at all, or an explicit none. Both leave
      // the leaf out of the containing block chain, which is the point.
      expect(['', 'none'], `${leaf.id} inline transform`).toContain(leaf.inlineTransform);
    }
  });

  test('arrow keys turn one leaf at a time, Home and End reach the covers', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    await page.keyboard.press('ArrowRight');
    await settled(page);
    expect(await currentPageId(page)).toBe('contents');

    await page.keyboard.press('ArrowLeft');
    await settled(page);
    expect(await currentPageId(page)).toBe('hero');

    await page.keyboard.press('End');
    await settled(page);
    expect(await currentPageId(page)).toBe('credits');

    await page.keyboard.press('Home');
    await settled(page);
    expect(await currentPageId(page)).toBe('hero');
  });

  test('one wheel gesture turns exactly one page', async ({ page, isMobile }) => {
    // The wheel is a pointer gesture. A touch viewport navigates by swipe.
    test.skip(isMobile === true, 'wheel is a pointer input; mobile turns by swipe');
    await page.goto('/');
    await settled(page);

    await page.mouse.move(400, 400);

    // A single gesture arrives as a burst of events. All but the first fall
    // inside the lockout, so the burst must still be worth exactly one turn.
    for (let i = 0; i < 6; i += 1) {
      await page.mouse.wheel(0, 120);
    }
    await settled(page);
    expect(await currentPageId(page)).toBe('contents');

    // A later, distinct gesture turns again.
    await page.waitForTimeout(900);
    await page.mouse.wheel(0, 120);
    await settled(page);
    expect(await currentPageId(page)).toBe('projects-2');

    await page.waitForTimeout(900);
    await page.mouse.wheel(0, -120);
    await settled(page);
    expect(await currentPageId(page)).toBe('contents');
  });

  test('nothing on the document scrolls', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    const overflow = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));

    expect(overflow.scrollHeight).toBeLessThanOrEqual(overflow.innerHeight + 1);
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);
  });

  test('no leaf overflows its own page at any viewport', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    const overflowing = await page.evaluate((ids) => {
      const bad: { id: string; content: number; box: number }[] = [];
      for (const id of ids) {
        const frame = document.querySelector(`[data-page-id="${id}"]`) as HTMLElement;
        const section = frame.querySelector('section, footer') as HTMLElement | null;
        if (!section) continue;
        // Splitting is the answer to overflow, so a page that needs a
        // scrollbar is a page model bug, not a styling detail.
        if (section.scrollHeight > section.clientHeight + 2) {
          bad.push({ id, content: section.scrollHeight, box: section.clientHeight });
        }
      }
      return bad;
    }, PAGE_IDS);

    expect(overflowing, JSON.stringify(overflowing)).toEqual([]);
  });

  test('a hashed URL opens straight to its page, and back turns backward', async ({ page }) => {
    await page.goto('/#minigame');
    await settled(page);
    expect(await currentPageId(page)).toBe('minigame');

    await page.goto('/#statement');
    await settled(page);
    expect(await currentPageId(page)).toBe('statement');

    // Turning updates the hash, and the back button walks it back.
    await page.keyboard.press('ArrowRight');
    await settled(page);
    expect(await currentPageId(page)).toBe('minigame');
    expect(new URL(page.url()).hash).toBe('#minigame');

    await page.goBack();
    await settled(page);
    expect(await currentPageId(page)).toBe('statement');
  });

  test('the nav and the index tabs both jump to their section', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    await page.locator('nav a[href="#experience"]').click();
    await settled(page);
    expect(await currentPageId(page)).toBe('experience');
    await expect(page.locator('nav a[href="#experience"]')).toHaveAttribute('data-active', 'true');

    await page.locator('nav a[href="#minigame"]').click();
    await settled(page);
    expect(await currentPageId(page)).toBe('minigame');
    await expect(page.locator('nav a[href="#personal"]')).toHaveAttribute('data-active', 'false');
  });

  test('the hero CTA and the back cover link turn instead of jumping', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    await page.locator('#hero a[href="#projects"]').click();
    await settled(page);
    expect(await currentPageId(page)).toBe('projects');

    await page.goto('/#credits');
    await settled(page);
    await page.locator('footer a[href="#hero"]').click();
    await settled(page);
    expect(await currentPageId(page)).toBe('hero');
  });

  test('the printed pagination tracks the leaf', async ({ page }) => {
    await page.goto('/');
    await settled(page);
    const pagination = page.locator('[data-testid="page-number"]');
    await expect(pagination).toContainText('1.');
    await expect(pagination).toContainText(`of ${PAGE_IDS.length}`);

    await page.keyboard.press('ArrowRight');
    await settled(page);
    await expect(pagination).toContainText('2.');
  });

  test('the project modal still opens, traps, and closes on a leaf', async ({ page }) => {
    await page.goto('/#projects');
    await settled(page);

    await page.locator('[data-testid="project-card"]').first().click();
    const modal = page.locator('[data-testid="project-modal"]');
    await expect(modal).toBeVisible();

    // Portalled out of the book: perspective on the book container would
    // otherwise become this panel's containing block.
    const parentage = await page.evaluate(() => {
      const dialog = document.querySelector('[data-testid="project-modal"]') as HTMLElement;
      return {
        insideBook: dialog.closest('[data-page-id]') !== null,
        layerPosition: getComputedStyle(dialog.parentElement as HTMLElement).position,
      };
    });
    expect(parentage.insideBook).toBe(false);
    expect(parentage.layerPosition).toBe('fixed');

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    // The book must not have turned while the modal owned the keyboard.
    expect(await currentPageId(page)).toBe('projects');
  });
});

test.describe('Flipbook under reduced motion', () => {
  test('turns crossfade with no rotation anywhere', async ({ page }) => {
    // Emulated on the page rather than declared through the reducedMotion
    // fixture. The fixture does not reach the renderer in this setup: the page
    // reports prefers-reduced-motion as no-preference under it, which made this
    // test pass without ever exercising the path it is named after.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await settled(page);

    const rotated: string[] = [];
    page.on('console', () => undefined);

    await page.keyboard.press('ArrowRight');
    // Sample mid turn: under reduced motion no leaf may carry a 3D transform.
    for (let i = 0; i < 4; i += 1) {
      const found = await page.evaluate(() =>
        [...document.querySelectorAll('[data-page-id]')]
          .map((element) => getComputedStyle(element as HTMLElement).transform)
          .filter((value) => value !== 'none' && !value.startsWith('matrix(1, 0, 0, 1, 0, 0)')),
      );
      rotated.push(...found);
      await page.waitForTimeout(40);
    }
    await settled(page);

    expect(rotated, `unexpected transforms: ${JSON.stringify(rotated)}`).toEqual([]);
    expect(await currentPageId(page)).toBe('contents');
  });
});
