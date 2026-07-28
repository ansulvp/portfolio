# Architectural and Technical Requirements Analysis: R3 Minigame, R4 Production Quality, R5 Constraints

## 1. Executive Summary & Scope Assessment

This document provides a comprehensive technical investigation of Requirements 3 (Minigame), 4 (Production Quality), and 5 (Hard Constraints) for Ansul Patel's cinematic portfolio website.

The goal of this analysis is to define exact specs, implementation algorithms, state models, accessibility patterns, performance standards, and lint/validation checks to ensure zero-defect delivery across all targeted dimensions.

---

## 2. Requirement 3: Drag-and-Drop Tile Puzzle Minigame (R3)

### 2.1 Component Architecture & Layout
The minigame section ("REEL 05: INTERMISSION") consists of a custom drag-and-drop tile swap puzzle. The architecture comprises:
- `<MinigameSection />`: Section wrapper with kicker "REEL 05: INTERMISSION", title "THE POSTER PUZZLE", and background container.
- `<TilePuzzleContainer />`: Holds controls (difficulty toggle, timer, move counter, best score display) and grid frame.
- `<TilePuzzleGrid />`: The active grid container using `@dnd-kit/core` (`DndContext`) and `@dnd-kit/sortable` (`SortableContext`).
- `<PuzzleTile />`: Individual tile rendered with `@dnd-kit/sortable`'s `useSortable` hook.
- `<WinOverlay />`: Dialog or absolute overlay that triggers on puzzle completion.
- `<PosterSVG />`: Pure SVG/CSS artwork of "ANSUL PATEL: THE MOTION PICTURE".

### 2.2 SVG Movie Poster Composition & Slice Strategy
- Artwork Concept: A stylized film poster titled **"ANSUL PATEL: THE MOTION PICTURE"**.
- Specifications:
  - Base Dimensions: 600px width x 800px height (3:4 aspect ratio).
  - Background: Ink background `#141210` with subtle film texture, geometric frame borders, and gold decorative rules.
  - Typography inside SVG: Display serif title "ANSUL PATEL", kicker "A KENNESAW STATE PRODUCTION", subtitle "THE MOTION PICTURE", billing block at bottom ("PRODUCED BY ANSUL PATEL • DIRECTED BY NARRATIVE RIGOR • EDITING BY FINANCE").
  - Palette: Palette colors only (`#141210`, `#F5EFE4`, `#E0A83E`, `#7A2E2E`, `#8A857C`).
- Slicing Mechanism:
  - Each tile renders the full poster inside a container with `overflow: hidden`.
  - Position calculation per tile at grid coordinate `(row, col)` for grid size `N`:
    - Tile width percentage: `100 / N%`.
    - Tile height percentage: `100 / N%`.
    - Poster inner element transform: `translate(-col * (100 / N)%, -row * (100 / N)%)` with scale factor `N * 100%`.
    - Alternatively, CSS background properties or SVG `viewBox` clip paths can be calculated as:
      - `viewBox="${col * (600 / N)} ${row * (800 / N)} ${600 / N} ${800 / N}"`.
    - SVG `viewBox` clipping is the cleanest, zero-artifact approach across all screen densities.

### 2.3 @dnd-kit Integration & Interaction Mechanics
- Required Packages: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`.
- Sensors Configuration:
  ```typescript
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 8 },
  });
  const keyboardSensor = useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: { delay: 150, tolerance: 5 },
  });
  const sensors = useSensors(pointerSensor, keyboardSensor, touchSensor);
  ```
- Grid & Sortable Strategy:
  - Strategy: `rectSortingStrategy` from `@dnd-kit/sortable`.
  - Collision Detection: `closestCenter`.
  - Drag State & Visual Feedback:
    - Active tile scaling: `scale(1.05)` or `scale(1.08)`.
    - Drag shadow: `box-shadow: 0 12px 30px rgba(0,0,0,0.6), 0 0 0 2px #E0A83E`.
    - Drag cursor: `cursor: grabbing` on body during active drag.
    - Drop Animation: CSS spring transition (`transform 200ms cubic-bezier(0.18, 0.89, 0.32, 1.28)`).

### 2.4 Solvability & Shuffle Logic
- Shuffle Mechanism:
  - Initial Solved Array: `[0, 1, 2, ..., (N*N - 1)]`.
  - Shuffle Algorithm: Fisher-Yates shuffle algorithm.
  - Solvability / Non-Identity Validation:
    - For tile-swap puzzles (where any two tiles can be swapped), every permutation is solvable by a sequence of swaps.
    - Constraint: Shuffled array MUST NOT match the solved state (`JSON.stringify(shuffled) !== JSON.stringify(solved)`).
    - Extra quality check: Require at least `N*N - 2` tiles to be out of place so the puzzle is non-trivial upon mount.

### 2.5 State Management, Move Counter, Timer
- State Variables:
  - `gridSize`: `3` (default) or `4` ("Director's Cut").
  - `items`: Array of string IDs `['tile-0', 'tile-1', ...]`.
  - `moves`: `number`, initialized to `0`.
  - `hasStarted`: `boolean`, set to `true` on first `onDragStart` or `onDragEnd` when tile order changes.
  - `startTime`: `number | null`, recorded when `hasStarted` becomes `true`.
  - `elapsedSeconds`: `number`, updated every 1000ms via `setInterval` when `hasStarted` is true and `isSolved` is false.
  - `isSolved`: `boolean`, calculated after every swap: `items.every((id, idx) => id === `tile-${idx}`)`.
- Game Loop:
  - On tile swap (`onDragEnd` with `active.id !== over.id`):
    - Increment `moves` by 1.
    - If `!hasStarted`, set `hasStarted = true`.
    - Update `items` via `arrayMove(items, oldIndex, newIndex)`.
    - Check if `isSolved`: if true, stop timer, update local storage best score, trigger win overlay.

### 2.6 Win Overlay & Sound/Flicker Effects
- Overlay Specs:
  - Modal overlay with `backdrop-blur-md` and ink background overlay.
  - Poster scales up smoothly from grid to focal center.
  - Film grain flicker effect: keyframe opacity flicker (e.g. `opacity 0.04 <-> 0.08` rapidly for 600ms).
  - Copy:
    - Kicker: "THAT'S A WRAP"
    - Main Headline: "POSTER ASSEMBLED"
    - Stat Line: `[moves] moves, [MM:SS]`.
    - Best Score Comparison: "New Personal Best!" badge if record beaten.
  - Action Button: "Play again" (resets state, re-shuffles grid).

### 2.7 LocalStorage Persistence (SSR Guarded)
- Storage Key Schema:
  - 3x3 Grid: `ansul_puzzle_best_3x3`
  - 4x4 Grid: `ansul_puzzle_best_4x4`
- Value Schema: `{ moves: number, seconds: number, date: string }`
- SSR Guard:
  - Never access `window.localStorage` directly during server render.
  - Access inside `useEffect` or wrap in a client-side custom hook with `useState(null)` fallback to prevent React hydration mismatch errors.

### 2.8 Mobile Touch & Keyboard Accessibility
- Viewport target: Fully playable at 375px screen width.
- Dimensions at 375px:
  - Total grid width: 320px.
  - 3x3 tile size: ~100px width x 133px height (well above 44px minimum).
  - 4x4 tile size: ~75px width x 100px height (above 44px minimum).
- Touch Prevention:
  - Use `touch-action: none` only on active draggable tiles during pointer down/drag.
  - Provide regular touch scrolling when swiping outside tiles or scrolling vertically.
- Keyboard Navigation:
  - Each tile possesses `tabindex={0}` and focus ring.
  - Pressing `Space` or `Enter` picks up tile. Arrow keys move selection target. `Space` or `Enter` drops tile. `Escape` cancels move.

---

## 3. Requirement 4: Production Quality (R4)

### 3.1 Lighthouse Performance Targets (>= 95 Across All Categories)
To achieve >= 95 in Performance, Accessibility, Best Practices, and SEO:
- **Performance**:
  - Zero heavy external JS libraries beyond specified ceiling.
  - Next.js font optimization for local font files (Fraunces, Inter/DM Sans, Caveat) using `next/font/google` or `next/font/local` with `display: swap`.
  - SVG poster inline rendering (zero HTTP image requests).
  - CSS noise grain using SVG filter or lightweight repeating data URI, rendered on GPU layer (`will-change: transform`).
- **Accessibility**:
  - Full WCAG AA color contrast.
  - Semantic HTML structure.
  - Screen reader aria attributes (`aria-label`, `aria-expanded`, `aria-hidden`).
- **Best Practices**:
  - HTTPS enforcement in Next.js/Vercel header configuration.
  - Zero browser console errors/warnings.
  - Correct image aspect ratios and dimensions.
- **SEO**:
  - Full Next.js Metadata API setup with title, description, keywords, OpenGraph, Twitter tags.
  - `sitemap.ts` and `robots.ts` configured in `app/`.

### 3.2 WCAG AA Color Contrast Audit
Let's evaluate contrast ratios across all palette color pairs:
1. **Primary Text on Main Background**:
   - Background: `--ink` (`#141210`)
   - Text: `--screen` (`#F5EFE4`)
   - Calculated Contrast Ratio: **17.5:1** (Passes WCAG AAA for all text sizes).
2. **Kicker / Link / Accent Text on Main Background**:
   - Background: `--ink` (`#141210`)
   - Text: `--projector` (`#E0A83E`)
   - Calculated Contrast Ratio: **8.4:1** (Passes WCAG AAA for large text, WCAG AA for normal text; requirement is 4.5:1).
3. **Secondary Text on Main Background**:
   - Background: `--ink` (`#141210`)
   - Text: `--fog` (`#8A857C`)
   - Calculated Contrast Ratio: **5.1:1** (Passes WCAG AA for normal text > 4.5:1).
4. **Personal Section Text on Light Background**:
   - Background: `--screen` (`#F5EFE4`)
   - Text: `--ink` (`#141210`)
   - Calculated Contrast Ratio: **17.5:1** (Passes WCAG AAA).
5. **Velvet Red Accent Usage Guard**:
   - Background: `--ink` (`#141210`)
   - Text/Accent: `--velvet` (`#7A2E2E`)
   - Calculated Contrast Ratio: **1.8:1** (FAILS WCAG AA for body text!).
   - **MANDATORY RULE**: `--velvet` MUST NEVER be used as a standalone text color for readable copy on `--ink`. It is strictly restricted to decorative non-text annotations (e.g. circled SVG strokes) or large bold badges with high contrast outline.

### 3.3 Semantic Landmarks & Heading Hierarchy
- Landmark Tree:
  ```html
  <header> -> Fixed Nav Bar
  <main>
    <section id="hero"> -> Title Sequence (Reel 00)
    <section id="projects"> -> The Filmography (Reel 01)
    <section id="experience"> -> The Acts (Reel 02)
    <section id="personal"> -> Off Screen (Reel 03)
    <section id="minigame"> -> Intermission (Reel 04 / Poster Puzzle)
  </main>
  <footer> -> End Credits
  ```
- Heading Rule:
  - **Exactly ONE `<h1>` tag** on the page: `<h1 className="...">ANSUL PATEL</h1>` in the Hero section.
  - Section titles must use `<h2>`: e.g. `<h2>THE FILMOGRAPHY</h2>`.
  - Subsection items (Project cards, Act headers, Personal card titles) must use `<h3>`.
  - Sub-details use `<h4>`.

### 3.4 Visible Focus Ring Specification
- All interactive elements (`<button>`, `<a>`, `input`, grid tiles) must have clear, highly visible focus rings.
- Styling rule:
  - CSS Utility: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0A83E]`
  - Ensures gold amber contrast ring pops distinctly against both `--ink` and `--screen` backgrounds.

### 3.5 Prefers-Reduced-Motion Strategy
- CSS Policy:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, ::before, ::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```
- Framer Motion: Wrap root app in `<MotionConfig reducedMotion="user">`.
- Hand-Drawn / Annotation Layer: Keep static elements visible without drawing/writing animation.
- Minigame: Disable sliding animations; instant tile swap on drop.

### 3.6 Strict TypeScript & Zero `any` Enforcement
- Compiler Options in `tsconfig.json`:
  - `"strict": true`
  - `"noImplicitAny": true`
  - `"strictNullChecks": true`
  - `"noUnusedLocals": true`
  - `"noUnusedParameters": true`
- Zero `any` Verification:
  - Validation script / lint check must verify zero occurrences of `: any` or `as any` across all `.ts` and `.tsx` files.

### 3.7 SEO & Metadata Architecture
- File: `src/app/layout.tsx`
  - `metadataBase: new URL('https://ansulpatel.com')`
  - `title: { default: 'Ansul Patel | Finance & Film', template: '%s | Ansul Patel' }`
  - `description: 'Personal portfolio of Ansul Patel: Finance sophomore at Kennesaw State University bridging financial analysis, screenwriting, and narrative design.'`
  - `openGraph`: title, description, url, siteName, locale, type: 'website'.
  - `twitter`: card: 'summary_large_image', title, description.
- Files: `src/app/sitemap.ts` and `src/app/robots.ts`.

### 3.8 Ansul's README Guide Architecture
The project README.md must contain explicit, friendly instructions for Ansul:
1. **Overview & Philosophy**: How the cinematic portfolio works.
2. **Editing Content**:
   - How to edit project entries in `src/data/projects.ts`.
   - How to edit experience acts in `src/data/experience.ts`.
   - How to edit personal interests / film log in `src/data/personal.ts`.
3. **Updating Resume PDF**:
   - Place new PDF file at `/public/resume.pdf`.
4. **Development & Build**:
   - `npm install`
   - `npm run dev`
   - `npm run build`
5. **Deployment to Vercel**:
   - Connect GitHub repository to Vercel dashboard.
   - Configure domain and build command `npm run build`.

---

## 4. Requirement 5: Hard Constraints (R5)

### 4.1 Em Dash Prohibition
- Rule: **ZERO EM DASHES (` - ` or `&mdash;` or `\u2014`) allowed in ANY file** (`.ts`, `.tsx`, `.css`, `.md`, `README.md`, comments, copy, headers).
- Alternative Punctuation: Use colons (`:`), hyphens (`-`), commas (`,`), or periods (`.`).
- Verification Protocol: Run automated scan across all repository files:
  `grep -rn " - " .` and `grep -rn "&mdash;" .`

### 4.2 Banned Words & Voice Governance
- Strictly Banned Words:
  1. `delve`
  2. `seamless`
  3. `leverage`
  4. `passionate`
  5. `unlock`
  6. `elevate`
  7. `journey` (when used as a noun for career/life progression)
- Banned Phrasing / Patterns:
  - "in today's fast-paced world"
  - "passionate about"
  - Rule-of-three sentence padding (e.g., "innovative, dynamic, and forward-thinking")
  - Generic corporate fluff
- Permitted & Targeted Register:
  - Operational, grounded, film-literate, analytical.
  - Examples: "balance sheets", "story structure", "shot list", "unit economics", "Sundance shorts", "pacing".

### 4.3 Flat Color Palette & Zero Gradients Policy
- Allowed Tokens:
  - `--ink`: `#141210`
  - `--screen`: `#F5EFE4`
  - `--projector`: `#E0A83E`
  - `--velvet`: `#7A2E2E`
  - `--fog`: `#8A857C`
- Absolute Prohibition:
  - NO `linear-gradient`, `radial-gradient`, `conic-gradient` in CSS.
  - NO Tailwind gradient classes (`bg-gradient-to-*`, `from-*`, `to-*`, `via-*`).
  - Color transitions must be solid field state changes.

### 4.4 Asset & Image Restrictions
- NO Stock Imagery (Unsplash, Shutterstock, Pexels, etc.).
- NO Emoji characters in text or UI.
- Allowed Visual Assets:
  - Pure SVG graphics generated inline or as React components.
  - Spacing icons from `lucide-react` (used sparingly).
  - Handwritten annotation layer via Caveat font.

### 4.5 Authentic Profile & Credential Rules
- All information must accurately reflect Ansul Patel: 20-year-old Finance sophomore at KSU.
- Placeholder entries in data files must be explicitly commented with `// TODO: Ansul`.
- Zero fake metrics, awards, or fake employer history.

### 4.6 No Backend / Static Data Architecture
- Site must be a purely static client-rendered Next.js application.
- All data stored in typed TypeScript files within `src/data/`.
- No database connections, server actions, API routes, or CMS integrations.

### 4.7 Dependency Ceiling Inventory
Permitted external packages:
- `next`
- `react` / `react-dom`
- `tailwindcss` / `@tailwindcss/postcss`
- `framer-motion`
- `@dnd-kit/core`
- `@dnd-kit/sortable`
- `@dnd-kit/utilities`
- `lucide-react`
- `rough-notation`
- `@vercel/analytics`
- Note: Any additional dependency introduced requires written justification.

### 4.8 Font Usage Restriction
- `Caveat` font (handwriting) is strictly restricted to:
  1. `<MarginNote />` components.
  2. `<Annotation />` doodles and labels.
- Caveat MUST NEVER be used for body paragraphs, section titles, or subheadings.

### 4.9 UX Restrictions
- NO Scroll-jacking.
- NO Autoplay audio or video.
- NO Focus trapping outside active modal dialogs.
- NO Parallax scrolling effects.

---

## 5. Summary Verification Checklist for Implementers

| Area | Checkpoint | Verification Method |
|---|---|---|
| R3 Minigame | 3x3 & 4x4 tile swap grid with @dnd-kit | Functional UI check & drag test |
| R3 Minigame | SVG movie poster artwork sliced per tile | Visual inspection of tiles |
| R3 Minigame | Solvable shuffle & non-identity assertion | Code audit & reshuffle test |
| R3 Minigame | Move counter + timer starting on first move | Counter & timer update check |
| R3 Minigame | Win overlay with stats & restart button | Solve puzzle to trigger overlay |
| R3 Minigame | LocalStorage persistence with SSR guard | Reload page after win |
| R3 Minigame | Touch targets >=44px & keyboard support | 375px mobile audit & keyboard tab test |
| R4 Quality | Lighthouse >=95 in all 4 categories | Run Lighthouse audit |
| R4 Quality | WCAG AA contrast (amber on ink = 8.4:1) | Color contrast checker |
| R4 Quality | Semantic HTML landmarks & 1 h1 tag | HTML tag tree inspection |
| R4 Quality | Visible focus rings (--projector amber) | Tab through all interactive elements |
| R4 Quality | Prefers-reduced-motion CSS & MotionConfig | Toggle reduced motion in devtools |
| R4 Quality | Clean `npm run build` & zero `any` types | Compiler & grep check |
| R4 Quality | Complete README.md for Ansul | Verify file existence & contents |
| R5 Constraints | ZERO em dashes in any repo file | Repository text scan |
| R5 Constraints | ZERO banned words or phrases | Copy text audit |
| R5 Constraints | ZERO CSS gradients | CSS grep for gradient rules |
| R5 Constraints | ZERO stock images or emoji | Asset audit |
| R5 Constraints | Dependency ceiling respected | Audit package.json |
