# E2E Test Infrastructure & Architecture

This document describes the design, architecture, and execution workflow for the automated End-to-End (E2E) test suite of Ansul Patel's cinematic portfolio website.

---

## 1. Overview and Architecture

The E2E test infrastructure is powered by Playwright and a Node-based test runner script (`tests/e2e/runner.js`). The test suite is organized into four distinct tiers covering features, boundary conditions, cross-feature interactions, and real-world user navigation journeys.

```
tests/e2e/
├── playwright.config.ts    # Playwright test framework configuration
├── helpers.ts             # Shared selectors, assertions, banned word & em dash validators
├── tier1_features.spec.ts  # Tier 1: Feature Coverage (Reels 01 to 05, Navbar, Footer)
├── tier2_boundaries.spec.ts# Tier 2: Viewports (375px/1920px), 4x4 minigame, reduced motion, modal bounds
├── tier3_cross_feature.spec.ts # Tier 3: Hero-to-Modal flow, body scroll lock, localStorage score persistence, color tokens
├── tier4_real_world.spec.ts# Tier 4: Full cinephile visitor journey & Recruiter fast scan flow
├── runner.js              # Automated CLI runner, em dash validator, and JSON reporting engine
└── e2e-summary.json       # Generated test execution summary report
```

---

## 2. Test Suite Breakdown across Tiers 1 to 4

### Tier 1: Feature Coverage (`tier1_features.spec.ts`)
1. **Navbar scroll highlight and active state tracking**:
   - Scroll tracking for `#hero`, `#projects`, `#experience`, `#personal`, and `#minigame`.
   - Backdrop blur activation post-hero scroll.
2. **Hero section title sequence, CTAs, and annotations**:
   - Kicker ("A KENNESAW STATE PRODUCTION"), title reveal ("ANSUL PATEL"), subtitle ("Finance by day. Film by heart."), status badge ("Now showing: Sophomore year").
   - View Work CTA link (`#projects`) and contact mailto link.
   - Rough-notation velvet-red circle around "heart" and sketched arrow with "start here" label.
3. **Projects grid, category tags, and modal detail interaction**:
   - 4 film one-sheet project cards with tags ("FILM", "FINANCE", "WRITING", "SYSTEMS").
   - Detail view modal opening with description, process notes, tools list, link, and close button.
4. **Experience timeline ACT I, II, III and resume download**:
   - ACT I, ACT II, ACT III timeline entries with roles, dates, bullets, and setup takeaways.
   - Resume download button linking to `/resume.pdf`.
5. **Personal section tonal shift, film log, and scrapbook cards**:
   - Tonal shift to cream (`--screen` / `#F5EFE4`) background.
   - Film log ("Now Showing") with projector reel ratings and hot takes.
   - Scrapbook interest cards ("Recurring Motifs") with rotation, tape pseudo elements, and wavy borders.
   - Director's Statement first-person paragraph.
6. **Minigame 3x3 drag and drop puzzle and win overlay**:
   - 3x3 default puzzle grid with draggable tiles.
   - Move counter, timer display, win overlay triggering ("That's a wrap.", move count, time).
7. **Footer credits, social links, and back-to-top button**:
   - Sign-off ("Written, produced, and lived by ANSUL PATEL.").
   - Location ("Shot on location in Kennesaw, Georgia.").
   - Links (LinkedIn, email, resume) and back-to-top button.
8. **Copy & Brand Constraints**:
   - Zero banned AI-tell words ("delve", "seamless", "leverage", "passionate", "unlock", "elevate", "journey" as career noun).
   - Zero em dashes (`\u2014`) in site copy and code.

### Tier 2: Boundary & Corner Cases (`tier2_boundaries.spec.ts`)
1. **375px Mobile Viewport Layout and Hit Targets**:
   - Verifies zero horizontal overflow scrollbars on 375px viewport.
   - Verifies experience timeline vertical orientation layout.
   - Verifies minigame puzzle tiles meet minimum 44px hit target size.
2. **1920px Desktop Viewport Layout and Grid Alignment**:
   - Verifies horizontal experience timeline layout.
   - Verifies 2-column project grid alignment.
3. **4x4 Minigame Mode Toggle and Grid Resizing**:
   - Switches grid mode from 3x3 (9 tiles) to 4x4 "Director's Cut" (16 tiles).
   - Verifies score counter and timer reset.
4. **prefers-reduced-motion Fallback Check**:
   - Emulates `prefers-reduced-motion: reduce`.
   - Confirms non-essential animations are hidden while minigame remains completely functional.
5. **Invalid Modal State and Escape Key Recovery**:
   - Verifies pressing Escape key closes open project modal.
   - Verifies backdrop click closes modal.

### Tier 3: Cross-Feature Interactions (`tier3_cross_feature.spec.ts`)
1. **Hero CTA Navigation to Projects Modal Interaction Chain**:
   - Clicking Hero CTA scrolls directly to Projects, opens card modal, closes modal, and returns to navbar tracking.
2. **Modal Scroll Locking and Focus Trap Restoration**:
   - Verifies `overflow: hidden` on body when modal opens, and restoration when modal closes.
3. **Minigame Score Persistence in localStorage**:
   - Tests saving best score to `ansul_puzzle_best_scores` and verifying persistence across page reloads.
4. **Cinema-at-Night Flat Color Palette Token Compliance**:
   - Asserts exact hex/rgb colors: `--ink` (`#141210`), `--screen` (`#F5EFE4`), `--projector` (`#E0A83E`), `--velvet` (`#7A2E2E`), `--fog` (`#8A857C`).

### Tier 4: Real-World User Navigation Flows (`tier4_real_world.spec.ts`)
1. **Full Cinephile Visitor Journey Flow**:
   - Comprehensive multi-step walkthrough: Hero intro -> View Work CTA -> Projects modal -> Experience Acts -> Personal section film log & scrapbook -> Minigame -> Footer back-to-top.
2. **Recruiter Fast Scan Flow**:
   - Fast direct navigation: Navbar jump to Experience -> Resume download -> Navbar jump to Projects -> LinkedIn contact link.

---

## 3. Test Runner & Verification Workflow

### Command Line Interface
- Run entire E2E suite runner:
  ```bash
  node tests/e2e/runner.js
  ```
- Run via npm script:
  ```bash
  npm run test:e2e
  ```
- Run Playwright directly:
  ```bash
  npx playwright test
  ```

### Em Dash Constraint Enforcement
The test runner script (`tests/e2e/runner.js`) automatically scans all files in `tests/e2e/` for em dash (`\u2014`) occurrences. If any em dash is found in test code or documentation within `tests/e2e/`, the run immediately terminates with an error code.

### Structured Output (`e2e-summary.json`)
Upon completion, the test runner outputs `tests/e2e/e2e-summary.json` containing total tests count, pass/fail counts, duration, and detailed breakdown per tier.
