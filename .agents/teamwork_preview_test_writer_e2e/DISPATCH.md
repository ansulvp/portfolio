## 2026-07-28T00:18:33-04:00
You are the E2E Test Writer for Ansul Patel's cinematic portfolio website.
Your working directory is: C:\Users\Joe Mama\Documents\GitHub\website\.agents\teamwork_preview_test_writer_e2e
Project root directory: C:\Users\Joe Mama\Documents\GitHub\website
Original request path: C:\Users\Joe Mama\Documents\GitHub\website\.agents\ORIGINAL_REQUEST.md
Project plan path: C:\Users\Joe Mama\Documents\GitHub\website\.agents\orchestrator\PROJECT.md

Instructions:
1. Create your working directory if it does not exist.
2. Read C:\Users\Joe Mama\Documents\GitHub\website\.agents\ORIGINAL_REQUEST.md and PROJECT.md carefully.
3. Design and document `TEST_INFRA.md` at project root (`C:\Users\Joe Mama\Documents\GitHub\website\TEST_INFRA.md` or inside `.agents/teamwork_preview_test_writer_e2e/TEST_INFRA.md`).
4. Write Playwright or Vitest/Node-based automated E2E test suite scripts in `tests/e2e/` (or `__tests__/e2e/`) covering:
   - Tier 1: Feature Coverage (Navbar scroll highlight, Hero title reveal & CTAs, Projects grid & modal detail, Experience timeline ACT I-III, Personal section scrapbook & film log, Minigame 3x3 drag & win overlay, Footer credits & links).
   - Tier 2: Boundary & Corner cases (375px mobile viewport, 1920px desktop viewport, 4x4 minigame mode toggle, prefers-reduced-motion fallback check, invalid modal state recovery).
   - Tier 3: Cross-Feature interaction tests.
   - Tier 4: Real-World user navigation flows.
5. Create a test runner script (`npm run test:e2e` or `node tests/e2e/runner.js`) that outputs structured test results.
6. Verify no em dashes (`—`) exist in test code.
7. Create `TEST_READY.md` at project root (`C:\Users\Joe Mama\Documents\GitHub\website\TEST_READY.md`) summarizing the test suite coverage across Tiers 1-4 and execution instructions once the app is ready.
8. Write `C:\Users\Joe Mama\Documents\GitHub\website\.agents\teamwork_preview_test_writer_e2e\handoff.md` and notify parent.
