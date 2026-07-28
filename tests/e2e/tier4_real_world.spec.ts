import { test, expect } from '@playwright/test';
import { SELECTORS, currentLeaf, settled } from './helpers';

test.describe('Tier 4: Real-World User Navigation Flows', () => {

  test('Full Cinephile Visitor Journey Flow', async ({ page }) => {
    // 1. Visitor lands on the cover
    await page.goto('/');
    await settled(page);
    await expect(page.locator(SELECTORS.hero.headline)).toBeVisible();
    await expect(page.locator(SELECTORS.hero.subtitle)).toBeVisible();
    expect(await currentLeaf(page)).toBe('hero');

    // 2. Turns to the contents, the way you would with a bound document
    await page.keyboard.press('ArrowRight');
    await settled(page);
    expect(await currentLeaf(page)).toBe('contents');

    // 3. Takes the contents line through to the filmography
    await page.locator('#contents a[href="#projects"]').click();
    await settled(page);
    expect(await currentLeaf(page)).toBe('projects');

    // 4. Opens a one-sheet and reads the production file
    const cards = page.locator('[data-page-id="projects"] [data-testid="project-card"]');
    await cards.first().click();
    const modal = page.locator(SELECTORS.projects.modal);
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Behind the scenes');
    await page.locator(SELECTORS.projects.modalClose).click();
    await expect(modal).toHaveCount(0);

    // 5. Turns on to the second filmography leaf
    await page.keyboard.press('ArrowRight');
    await settled(page);
    expect(await currentLeaf(page)).toBe('projects-2');

    // 6. On to the acts, and opens one
    await page.locator(SELECTORS.navLinks.experience).click();
    await settled(page);
    await expect(page.locator(SELECTORS.experience.act1)).toBeVisible();
    await page.locator('#experience button[aria-expanded]').first().click();
    await expect(page.locator('#experience button[aria-expanded="true"]')).toHaveCount(1);

    // 7. Off Screen, then the intermission
    await page.locator(SELECTORS.navLinks.personal).click();
    await settled(page);
    await expect(page.locator(SELECTORS.personal.filmLog)).toBeVisible();

    await page.locator(SELECTORS.navLinks.minigame).click();
    await settled(page);
    await expect(page.locator(SELECTORS.minigame.reelMarker)).toBeVisible();
    await expect(page.locator(SELECTORS.minigame.puzzleTile)).toHaveCount(9);

    // 8. Reaches the back cover and takes the link home
    await page.keyboard.press('End');
    await settled(page);
    expect(await currentLeaf(page)).toBe('credits');
    await expect(page.locator(SELECTORS.footer.creditsSignoff)).toBeVisible();

    await page.locator(SELECTORS.footer.backToTop).click();
    await settled(page);
    expect(await currentLeaf(page)).toBe('hero');
    await expect(page.locator(SELECTORS.hero.headline)).toBeVisible();
  });

  test('Recruiter Fast Scan Flow', async ({ page }) => {
    await page.goto('/');
    await settled(page);

    // Straight to the acts from the title bar
    await page.locator(SELECTORS.navLinks.experience).click();
    await settled(page);
    expect(await currentLeaf(page)).toBe('experience');
    await expect(page.locator(SELECTORS.experience.resumeButton)).toBeVisible();
    await expect(page.locator(SELECTORS.experience.resumeButton)).toHaveAttribute(
      'href',
      /resume\.pdf$/,
    );

    // Then the work
    await page.locator(SELECTORS.navLinks.projects).click();
    await settled(page);
    expect(await currentLeaf(page)).toBe('projects');
    await expect(page.locator('[data-page-id="projects"] [data-testid="project-card"]')).toHaveCount(2);

    // Then the way to get in touch, from the bar and from the back cover
    await expect(page.locator('nav a[href^="mailto:"]')).toBeVisible();

    await page.goto('/#credits');
    await settled(page);
    await expect(page.locator('footer a[href^="mailto:"]')).toBeVisible();
    await expect(page.locator('footer a[href*="linkedin"]')).toBeVisible();
  });

  test('A deep link shared into the book opens where it points', async ({ page }) => {
    // What a recruiter actually gets pasted into a message.
    await page.goto('/#experience');
    await settled(page);
    expect(await currentLeaf(page)).toBe('experience');
    await expect(page.locator(SELECTORS.experience.act1)).toBeVisible();
    await expect(page.locator(SELECTORS.navLinks.experience)).toHaveAttribute(
      'data-active',
      'true',
    );
  });

});
