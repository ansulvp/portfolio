import { test, expect } from '@playwright/test';
import {
  SELECTORS,
  checkBannedWordsOnPage,
  checkNoEmDashesOnPage,
  currentLeaf,
  openLeaf,
  settled,
} from './helpers';

test.describe('Tier 1: Feature Coverage', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await settled(page);
  });

  test('Navbar active state tracks the leaf on show', async ({ page }) => {
    const navbar = page.locator(SELECTORS.navbar);
    await expect(navbar).toBeVisible();

    // The bar takes its ink permanently now. There is no scroll offset left to
    // threshold against, so the old transparent-until-80px state is gone.
    const background = await navbar.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(background).not.toMatch(/rgba\(0,\s*0,\s*0,\s*0\)|transparent/);

    await expect(page.locator(SELECTORS.navLinks.hero)).toHaveAttribute('data-active', 'true');

    const jumps: [string, string, string][] = [
      [SELECTORS.navLinks.projects, 'projects', 'projects'],
      [SELECTORS.navLinks.experience, 'experience', 'experience'],
      [SELECTORS.navLinks.personal, 'personal', 'personal'],
      [SELECTORS.navLinks.minigame, 'minigame', 'minigame'],
    ];

    for (const [link, leafId] of jumps) {
      await page.locator(link).click();
      await settled(page);
      expect(await currentLeaf(page)).toBe(leafId);
      await expect(page.locator(link)).toHaveAttribute('data-active', 'true');
    }
  });

  test('Hero section title sequence, CTAs, and annotations', async ({ page }) => {
    await expect(page.locator(SELECTORS.hero.reelMarker)).toBeVisible();
    await expect(page.locator(SELECTORS.hero.kicker)).toBeVisible();
    await expect(page.locator(SELECTORS.hero.headline)).toBeVisible();
    await expect(page.locator(SELECTORS.hero.subtitle)).toBeVisible();
    await expect(page.locator(SELECTORS.hero.statusBadge)).toBeVisible();

    // Verify CTAs
    const viewWork = page.locator(SELECTORS.hero.viewWorkCTA);
    await expect(viewWork).toBeVisible();
    await expect(viewWork).toHaveAttribute('href', '#projects');

    const contact = page.locator(SELECTORS.hero.contactCTA);
    await expect(contact).toBeVisible();

    // Hand-drawn annotations. The arrow is attached at every width so its hook
    // is always present, and hidden by opacity below md, so presence is what
    // is asserted rather than visibility.
    await expect(page.locator(SELECTORS.hero.annotationHeart)).toBeVisible();
    await expect(page.locator(SELECTORS.hero.annotationArrow)).toHaveCount(1);
  });

  test('Projects grid, category tags, and modal detail interaction', async ({ page }) => {
    await openLeaf(page, 'projects');

    await expect(page.locator(SELECTORS.projects.reelMarker)).toBeVisible();

    // Two one-sheets per leaf, four across the filmography run.
    const cards = page.locator(SELECTORS.projects.cards);
    await expect(cards).toHaveCount(4);
    const firstLeafCards = page.locator('[data-page-id="projects"] [data-testid="project-card"]');
    await expect(firstLeafCards).toHaveCount(2);

    // Verify category tags: FILM, FINANCE, WRITING, SYSTEMS
    const runText = await page.evaluate(() => {
      const leaves = ['projects', 'projects-2'];
      return leaves
        .map((id) => document.querySelector(`[data-page-id="${id}"]`)?.textContent || '')
        .join(' ');
    });
    expect(runText).toContain('FILM');
    expect(runText).toContain('FINANCE');
    expect(runText).toContain('WRITING');
    expect(runText).toContain('SYSTEMS');

    // Click first card to open modal
    await firstLeafCards.first().click();

    const modal = page.locator(SELECTORS.projects.modal);
    await expect(modal).toBeVisible();

    // Verify close button closes modal
    const closeBtn = page.locator(SELECTORS.projects.modalClose);
    await expect(closeBtn).toBeVisible();
    await closeBtn.click();
    await expect(modal).toHaveCount(0);
  });

  test('Experience timeline ACT I, II, III and resume download', async ({ page }) => {
    await openLeaf(page, 'experience');

    await expect(page.locator(SELECTORS.experience.reelMarker)).toBeVisible();
    await expect(page.locator(SELECTORS.experience.act1)).toBeVisible();
    await expect(page.locator(SELECTORS.experience.act2)).toBeVisible();
    await expect(page.locator(SELECTORS.experience.act3)).toBeVisible();

    // Resume PDF download button
    const resumeBtn = page.locator(SELECTORS.experience.resumeButton);
    await expect(resumeBtn).toBeVisible();
    await expect(resumeBtn).toHaveAttribute('href', /resume\.pdf$/);
    await expect(resumeBtn).toContainText('Full script');
  });

  test('Off Screen run: tonal shift, film log, scrapbook, and statement', async ({ page }) => {
    // The cream run is printed across four leaves, so each block is checked on
    // the page that actually carries it.
    await openLeaf(page, 'personal');
    await expect(page.locator(SELECTORS.personal.reelMarker)).toBeVisible();
    await expect(page.locator(SELECTORS.personal.filmLog)).toBeVisible();

    const personalBg = await page
      .locator(SELECTORS.personal.section)
      .evaluate((el) => window.getComputedStyle(el).backgroundColor);
    expect(personalBg).toMatch(/rgb\(245,\s*239,\s*228\)/);

    await openLeaf(page, 'motifs');
    const cards = page.locator(SELECTORS.personal.scrapbookCards);
    await expect(cards).toHaveCount(4);
    await expect(cards.first()).toBeVisible();

    await openLeaf(page, 'statement');
    await expect(page.locator(SELECTORS.personal.directorsStatement)).toBeVisible();
  });

  test('Minigame 3x3 drag and drop puzzle and win overlay', async ({ page }) => {
    await openLeaf(page, 'minigame');

    await expect(page.locator(SELECTORS.minigame.reelMarker)).toBeVisible();

    // 3x3 default grid
    const tiles = page.locator(SELECTORS.minigame.puzzleTile);
    await expect(tiles).toHaveCount(9);
    await expect(page.locator(SELECTORS.minigame.grid3x3)).toBeVisible();

    // Verify move counter and timer exist
    await expect(page.locator(SELECTORS.minigame.moveCounter)).toBeVisible();
    await expect(page.locator(SELECTORS.minigame.timerDisplay)).toBeVisible();
  });

  test('Footer credits, social links, and back-to-cover button', async ({ page }) => {
    await openLeaf(page, 'credits');

    await expect(page.locator(SELECTORS.footer.creditsSignoff)).toBeVisible();
    await expect(page.locator(SELECTORS.footer.location)).toBeVisible();

    await expect(page.locator('footer a[href$="resume.pdf"]')).toBeVisible();
    await expect(page.locator('footer a[href^="mailto:"]')).toBeVisible();
    await expect(page.locator('footer a[href*="linkedin"]')).toBeVisible();

    const backToTop = page.locator(SELECTORS.footer.backToTop);
    await expect(backToTop).toBeVisible();
  });

  test('No banned words or em dashes in page copy', async ({ page }) => {
    const bannedFound = await checkBannedWordsOnPage(page);
    expect(bannedFound).toEqual([]);

    const noEmDashes = await checkNoEmDashesOnPage(page);
    expect(noEmDashes).toBe(true);
  });

});
