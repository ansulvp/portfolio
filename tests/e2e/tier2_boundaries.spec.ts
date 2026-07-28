import { test, expect } from '@playwright/test';
import { SELECTORS, openLeaf, settled } from './helpers';

test.describe('Tier 2: Boundary and Corner Cases', () => {

  test('375px Mobile Viewport Layout and Hit Targets', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await settled(page);

    // Check no horizontal scrollbar / overflow on window
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

    // Verify experience timeline vertical orientation on mobile
    await openLeaf(page, 'experience');
    const actsContainer = page.locator('#experience .timeline-container, #experience [data-testid="timeline"]');
    await expect(actsContainer).toHaveCount(1);
    const flexDirection = await actsContainer.evaluate((el) => window.getComputedStyle(el).flexDirection);
    expect(['column', 'column-reverse']).toContain(flexDirection);

    // Minigame tiles min hit target >= 44px, measured on the leaf that is up.
    await openLeaf(page, 'minigame');
    const tiles = page.locator(SELECTORS.minigame.puzzleTile);
    await expect(tiles).toHaveCount(9);
    const boundingBox = await tiles.first().boundingBox();
    expect(boundingBox).not.toBeNull();
    if (boundingBox) {
      expect(boundingBox.width).toBeGreaterThanOrEqual(44);
      expect(boundingBox.height).toBeGreaterThanOrEqual(44);
    }

    // Director's cut has to clear the same bar, since it is the tighter board.
    await page.locator(SELECTORS.minigame.toggle4x4).click();
    await expect(page.locator(SELECTORS.minigame.puzzleTile)).toHaveCount(16);
    const smallBox = await page.locator(SELECTORS.minigame.puzzleTile).first().boundingBox();
    expect(smallBox).not.toBeNull();
    if (smallBox) {
      expect(smallBox.width).toBeGreaterThanOrEqual(44);
      expect(smallBox.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('1920px Desktop Viewport Layout and Grid Alignment', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await settled(page);

    // Verify desktop horizontal timeline orientation
    await openLeaf(page, 'experience');
    const actsContainer = page.locator('#experience .timeline-container, #experience [data-testid="timeline"]');
    await expect(actsContainer).toHaveCount(1);
    const flexDirection = await actsContainer.evaluate((el) => window.getComputedStyle(el).flexDirection);
    expect(['row', 'row-reverse']).toContain(flexDirection);

    // Verify 2-column project grid
    await openLeaf(page, 'projects');
    const projectsGrid = page.locator('#projects [data-testid="projects-grid"]');
    await expect(projectsGrid).toHaveCount(1);
    const gridCols = await projectsGrid.evaluate((el) => window.getComputedStyle(el).gridTemplateColumns);
    const cols = gridCols.split(' ').filter(Boolean);
    expect(cols.length).toBeGreaterThanOrEqual(2);
  });

  test('4x4 Minigame Mode Toggle and Grid Resizing', async ({ page }) => {
    await openLeaf(page, 'minigame');

    // Default 3x3 mode has 9 tiles
    const tiles = page.locator(SELECTORS.minigame.puzzleTile);
    await expect(tiles).toHaveCount(9);
    await expect(page.locator(SELECTORS.minigame.grid3x3)).toHaveCount(1);

    // Toggle 4x4 mode
    const toggleBtn = page.locator(SELECTORS.minigame.toggle4x4);
    await expect(toggleBtn).toBeVisible();
    await toggleBtn.click();

    await expect(tiles).toHaveCount(16);
    await expect(page.locator(SELECTORS.minigame.grid4x4)).toHaveCount(1);

    // Toggle back to 3x3
    await toggleBtn.click();
    await expect(tiles).toHaveCount(9);
  });

  test('prefers-reduced-motion Fallback Check', async ({ page }) => {
    // Emulate reduced motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openLeaf(page, 'minigame');

    // Puzzle stays fully playable with the animation stripped out.
    const tiles = page.locator(SELECTORS.minigame.puzzleTile);
    await expect(tiles).toHaveCount(9);
    await expect(page.locator(SELECTORS.minigame.moveCounter)).toBeVisible();
  });

  test('Invalid Modal State and Escape Key Recovery', async ({ page }) => {
    await openLeaf(page, 'projects');

    const cards = page.locator('[data-page-id="projects"] [data-testid="project-card"]');
    await cards.first().click();

    const modal = page.locator(SELECTORS.projects.modal);
    await expect(modal).toBeVisible();

    // Pressing Escape should close the modal and must not turn the page: the
    // book stands down from the keyboard while a dialog owns it.
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(page.locator('[data-page-id="projects"]')).toHaveAttribute('data-current', 'true');

    // The backdrop closes it too.
    await cards.first().click();
    await expect(modal).toBeVisible();
    await page.locator('[role="presentation"]').click({ position: { x: 5, y: 5 } });
    await expect(modal).toHaveCount(0);
  });

});
