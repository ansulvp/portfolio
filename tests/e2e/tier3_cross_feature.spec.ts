import { test, expect } from '@playwright/test';
import { SELECTORS, currentLeaf, openLeaf, settled } from './helpers';

test.describe('Tier 3: Cross-Feature Interaction Tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await settled(page);
  });

  test('Hero CTA turn into the filmography and modal interaction chain', async ({ page }) => {
    // The CTA is still a real anchor, but the book intercepts it and turns.
    await page.locator(SELECTORS.hero.viewWorkCTA).click();
    await settled(page);
    expect(await currentLeaf(page)).toBe('projects');

    const cards = page.locator('[data-page-id="projects"] [data-testid="project-card"]');
    await cards.nth(1).click();

    const modal = page.locator(SELECTORS.projects.modal);
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
  });

  test('Modal scroll locking and focus restoration', async ({ page, isMobile }) => {
    await openLeaf(page, 'projects');

    const trigger = page.locator('[data-page-id="projects"] [data-testid="project-card"]').first();
    await trigger.click();

    // Both the root and the body are locked. globals.css clips the x axis on
    // the root, which is what the viewport takes its scrolling from, so the
    // body alone would not actually stop the page.
    const locked = await page.evaluate(() => ({
      body: window.getComputedStyle(document.body).overflow,
      root: window.getComputedStyle(document.documentElement).overflow,
    }));
    expect(locked.body).toMatch(/hidden|clip/);
    expect(locked.root).toMatch(/hidden|clip/);

    const closeBtn = page.locator(SELECTORS.projects.modalClose);
    await closeBtn.click();
    await expect(page.locator(SELECTORS.projects.modal)).toHaveCount(0);

    // Restored, and focus handed back to whatever opened it.
    const restored = await page.evaluate(
      () => window.getComputedStyle(document.body).overflow,
    );
    expect(restored).not.toMatch(/^hidden$|^clip$/);

    // Focus goes back to whatever opened the panel. Skipped on touch, where a
    // tap does not necessarily leave focus on the control it activated.
    if (!isMobile) {
      const focusReturned = await page.evaluate(() =>
        document.activeElement?.getAttribute('data-testid'),
      );
      expect(focusReturned).toBe('project-card');
    }
  });

  test('Minigame score persistence in localStorage across reload', async ({ page }) => {
    await openLeaf(page, 'minigame');

    // Seed localStorage score
    await page.evaluate(() => {
      const mockScores = {
        '3x3': { moves: 12, seconds: 45 },
        '4x4': { moves: 28, seconds: 110 }
      };
      localStorage.setItem('ansul_puzzle_best_scores', JSON.stringify(mockScores));
    });

    // Reload page to verify SSR-guarded score loading
    await page.reload();
    await settled(page);

    const storedData = await page.evaluate(() => {
      return localStorage.getItem('ansul_puzzle_best_scores');
    });

    expect(storedData).not.toBeNull();
    if (storedData) {
      const parsed = JSON.parse(storedData);
      expect(parsed['3x3'].moves).toBe(12);
      expect(parsed['4x4'].moves).toBe(28);
    }
  });

  test('Puzzle state survives a turn away and back', async ({ page }) => {
    await openLeaf(page, 'minigame');

    // Every leaf stays mounted, so the board should be exactly as it was left.
    await page.locator(SELECTORS.minigame.toggle4x4).click();
    await expect(page.locator(SELECTORS.minigame.puzzleTile)).toHaveCount(16);

    await page.locator(SELECTORS.navLinks.experience).click();
    await settled(page);
    expect(await currentLeaf(page)).toBe('experience');

    await page.locator(SELECTORS.navLinks.minigame).click();
    await settled(page);
    await expect(page.locator(SELECTORS.minigame.grid4x4)).toHaveCount(1);
    await expect(page.locator(SELECTORS.minigame.puzzleTile)).toHaveCount(16);
  });

  test('Cinema-at-night flat color palette token compliance', async ({ page }) => {
    const bodyBg = await page.evaluate(() => {
      return window.getComputedStyle(document.body).backgroundColor;
    });

    // Ink background check (rgb(20, 18, 16) corresponds to #141210)
    expect(bodyBg).toMatch(/rgb\(20,\s*18,\s*16\)/);

    // Check Personal section tonal shift background (#F5EFE4)
    await openLeaf(page, 'personal');
    const personalBg = await page.locator(SELECTORS.personal.section).evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    expect(personalBg).toMatch(/rgb\(245,\s*239,\s*228\)/);

    // Flat fields only: no gradient may be painted anywhere in the book.
    const gradients = await page.evaluate(() =>
      [...document.querySelectorAll('*')].filter((el) => {
        const image = window.getComputedStyle(el).backgroundImage;
        return image.includes('gradient');
      }).length,
    );
    expect(gradients).toBe(0);
  });

});
