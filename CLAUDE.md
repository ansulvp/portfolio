# CLAUDE.md

## Project: Ansul Patel Cinematic Portfolio

A single-page cinematic portfolio for Ansul Patel, a 20-year-old Finance sophomore at Kennesaw State University who bridges financial analysis with film, screenwriting, and narrative design. The site uses film as its framing device: sections are numbered as "reels," experience is told in "acts," and the whole page reads like a title sequence, feature, and credits rolled into one.

## Current State

The scaffold and design system are complete. All components and page assembly remain unbuilt.

### What is DONE

- **Next.js 15+ App Router** with strict TypeScript (`tsconfig.json` has `strict: true`)
- **Dependencies installed** in `package.json`: framer-motion, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, rough-notation, lucide-react, @vercel/analytics, clsx, tailwind-merge
- **Design tokens** in `src/app/globals.css`:
  - `--ink: #141210` (near-black warm charcoal, primary background)
  - `--screen: #F5EFE4` (warm cream, primary text on dark, background for Personal section)
  - `--projector: #E0A83E` (amber gold, accents, links, kickers)
  - `--velvet: #7A2E2E` (deep theater-curtain red, sparingly)
  - `--fog: #8A857C` (muted warm gray, secondary text)
- **Tailwind v4** `@theme` block maps CSS vars to `--color-ink`, `--color-screen`, etc., and fonts to `--font-serif`, `--font-sans`, `--font-caveat`
- **Google Fonts** loaded in `src/app/layout.tsx`: Fraunces (display serif), DM Sans (body sans), Caveat (handwriting, annotations only)
- **Film grain overlay** (`.film-grain` class) and **sprocket divider** (`.sprocket-divider` class) in globals.css
- **Typed data files** in `src/data/`:
  - `projects.ts` exports `Project` interface and 4 placeholder projects
  - `experience.ts` exports `Act` interface and 3 acts (ACT I, ACT II, ACT III)
  - `personal.ts` exports `FilmEntry`, `InterestCard` interfaces, `filmLog` (5 entries), `interestCards` (4 cards with deterministic `rotationDeg`), and `directorsStatement`
- **404 page** at `src/app/not-found.tsx` with cinematic copy
- **Placeholder resume** at `public/resume.pdf`
- **`page.tsx`** exists but is a bare placeholder (just "ANSUL PATEL" heading and one line)

### What is NOT BUILT (the full remaining work)

All of the following must be created from scratch.

---

## File Structure to Create

```
src/
  components/
    layout/
      Nav.tsx              # Fixed nav bar with anchor links, active-section highlight on scroll
      Footer.tsx           # Credits-style footer
      SectionShell.tsx     # Wrapper: reel marker, kicker-headline, sprocket divider
    hero/
      Hero.tsx             # Full hero section with Framer Motion staggered reveal
    projects/
      ProjectsSection.tsx  # Section wrapper with kicker-headline
      ProjectCard.tsx      # Film one-sheet styled card
      ProjectModal.tsx     # Expanded detail view on click
    experience/
      ExperienceSection.tsx # Section wrapper
      ActsTimeline.tsx     # Horizontal (desktop) / vertical (mobile) timeline
      ActPanel.tsx         # Expandable act detail panel
    personal/
      PersonalSection.tsx  # Cream background contrast section
      FilmLog.tsx          # "Now Showing" film log with projector-reel ratings
      InterestCard.tsx     # Scrapbook-style card (rotation, tape, wavy border)
      DirectorsStatement.tsx # First-person paragraph block
    minigame/
      MinigameSection.tsx  # Section wrapper
      PosterPuzzle.tsx     # dnd-kit tile puzzle (3x3 default, 4x4 director's cut)
      PuzzleTile.tsx       # Individual draggable tile
      PosterImage.tsx      # CSS/SVG "ANSUL PATEL: THE MOTION PICTURE" poster
      WinOverlay.tsx       # Victory screen with stats
    ui/
      Kicker.tsx           # Small amber uppercase kicker text
      Headline.tsx         # Massive serif display headline
      Button.tsx           # Shared button styles (primary, secondary)
      Tag.tsx              # MPAA-style category chip ("FILM", "FINANCE", etc.)
      Annotation.tsx       # rough-notation wrapper (scroll-triggered circle/underline)
      MarginNote.tsx       # Caveat handwritten margin note, rotated 2-4 degrees
  data/
    puzzle.ts              # PuzzleTile interface, poster tile data, solvability utils
  lib/
    motion.ts              # Shared Framer Motion variants (fadeUp, stagger, viewport once)
    utils.ts               # cn() helper (clsx + tailwind-merge), other utilities
  app/
    page.tsx               # REWRITE: assemble all sections in reel order
    sitemap.ts             # Next.js sitemap generation
    robots.ts              # Next.js robots.txt generation
README.md                  # Content editing instructions for Ansul + Vercel deploy guide
```

---

## Design System Rules

### Palette
Flat colors only. No gradients anywhere. Depth comes from type scale, spacing, and the grain texture.

| Token | Hex | CSS var | Tailwind class |
|---|---|---|---|
| ink | #141210 | `var(--ink)` | `bg-ink`, `text-ink` |
| screen | #F5EFE4 | `var(--screen)` | `bg-screen`, `text-screen` |
| projector | #E0A83E | `var(--projector)` | `bg-projector`, `text-projector` |
| velvet | #7A2E2E | `var(--velvet)` | `bg-velvet`, `text-velvet` |
| fog | #8A857C | `var(--fog)` | `bg-fog`, `text-fog` |

### Typography
- **Display headlines**: `font-serif` (Fraunces), `clamp(2.5rem, 7vw, 6rem)`, tight leading
- **Kickers**: `0.75rem`, uppercase, `letter-spacing: 0.2em`, `text-projector`
- **Body**: `font-sans` (DM Sans), `1rem` to `1.125rem`, relaxed leading, `max-w-[65ch]`
- **Annotations ONLY**: `font-handwriting` class (Caveat), used exclusively for margin notes and doodle labels. NEVER for body copy or headlines.

### Recurring Patterns
- Every section opens with the **kicker-headline pattern**: small amber kicker, then massive serif headline
- Section numbers as **reel markers**: "REEL 01," "REEL 02," etc., placed top corner of each section
- **Sprocket dividers** between sections (use `.sprocket-divider` class)
- **Hand-drawn layer** (capped at 2-3 elements per section): rough-notation scroll-triggered effects on headline words, handwritten Caveat margin notes rotated 2-4 degrees, sketched SVG arrows/circles with genuinely irregular paths (not geometric shapes with a filter)
- Film-grain overlay is already in layout.tsx via `.film-grain` div

---

## Section Specifications

### REEL 01: Hero / "Title Sequence"

- Full viewport height, `--ink` background
- Kicker text: "A KENNESAW STATE PRODUCTION"
- Headline with **staggered word-by-word Framer Motion reveal**: "ANSUL PATEL" (h1, massive serif)
- Subtitle in smaller italic serif: "Finance by day. Film by heart."
- Positioning paragraph (use this exact copy): "I study balance sheets at Kennesaw State and story structure everywhere else. I'm building toward a career where those two things stop being separate: production work that runs on real numbers, and stories told with real discipline. This site is the reel so far."
- Two CTAs: primary "View the work" (scrolls to #projects), secondary "Get in touch" (mailto link)
- Pulsing amber dot with "Now showing: Sophomore year" status badge
- **Hand-drawn layer**: a `--velvet` red rough-notation circle animates around the word "heart" ~1s after headline settles; a sketched SVG arrow curves from paragraph toward "View the work" with a tiny Caveat label "start here"
- **Nav**: fixed top bar, transparent over hero, gains `--ink` background with backdrop-blur after 80px scroll. Links: Work, Experience, Off Screen, Play, Contact. Active section highlights on scroll using IntersectionObserver.

### REEL 02: Projects / "The Filmography"

- Kicker: "THE FILMOGRAPHY" / Headline: "SELECTED WORKS"
- Grid of project cards (2-column desktop, 1-column mobile), styled like film one-sheets: tall aspect ratio, display serif title, one-line logline, year, MPAA-style category tags
- Tags render as chips: "FILM," "FINANCE," "WRITING," "SYSTEMS"
- Clicking a card opens a modal (or expands in place on mobile) with: full description, "Behind the scenes" process notes, tools list, optional external link
- Data-driven from `src/data/projects.ts` (already populated with 4 placeholders)
- Margin note beside section: "the short version"

### REEL 03: Work Experience / "The Acts"

- Kicker: "THREE ACTS SO FAR" / Headline: "THE STORY IN PROGRESS"
- Timeline labeled ACT I, ACT II, ACT III. Horizontal on desktop (md+), vertical on mobile
- Each act panel expands on click/tap with: role, period, bullet points, and "what this act set up" takeaway line
- Include a "Full script (PDF)" download button linking to `/resume.pdf`
- Data-driven from `src/data/experience.ts` (already populated)
- Margin note: "act three is the fun part"

### REEL 04: Personal / "Off Screen"

- **Contrast section**: `--screen` cream background, `--ink` text. Tonal shift signals "the person, not the professional."
- Kicker: "OFF SCREEN" / Headline: "RECURRING MOTIFS"
- Three content blocks:
  1. **"Now Showing"** film log: 5 films from `personal.ts`, each with title, director, year, one-sentence hot take, and rating rendered as filled/empty projector reels (not stars). Max rating = 5.
  2. **"Recurring Motifs"** interest cards: scrapbook treatment with deterministic rotation (use `rotationDeg` from data), CSS pseudo-element tape strips at top corner, SVG wavy frame borders (genuinely hand-drawn irregular paths)
  3. **"Director's Statement"**: first-person paragraph from `personal.ts` data
- This section has the most Weston Estate scrapbook energy
- Margin note beside film log: "argue with me about these"
- Margin note beside director's statement: "the 7 year plan, roughly"

### REEL 05: Minigame / "Intermission"

- Kicker: "INTERMISSION" / Headline: "REASSEMBLE THE POSTER"
- **Game**: drag-and-drop tile puzzle using @dnd-kit/core + @dnd-kit/sortable
- **Poster image**: CSS/SVG composition of "ANSUL PATEL: THE MOTION PICTURE" movie poster (no external image dependency). Use Fraunces font, `--projector` and `--velvet` colors, film-strip borders
- **Puzzle mechanics**:
  - 3x3 grid (default) with 4x4 "Director's Cut" toggle
  - Tiles shuffle on mount to a **guaranteed-solvable, not-already-solved** arrangement (use inversion count parity check)
  - Tiles show lift shadow + slight scale while dragging; drops animate with spring
  - Move counter increments per swap; timer starts on first move
  - Win detection: when every tile index matches home index
  - Win overlay: poster scales up, grain flickers, displays "That's a wrap. [moves] moves, [time]." plus "Play again" button
  - Best score (fewest moves per difficulty) persisted in localStorage, SSR-guarded (`typeof window !== 'undefined'`)
  - Accessible: pointer + keyboard dnd-kit sensors, 44px minimum tile hit targets on mobile
  - Fully playable at 375px viewport width via touch
  - No scroll-jacking during drag
- Create `src/data/puzzle.ts` with tile interface and solvability utility functions

### Footer / "End Credits"

- Credits-style layout: "Written, produced, and lived by ANSUL PATEL."
- Links: LinkedIn (placeholder href), email (mailto), resume (/resume.pdf)
- Sign-off: "Shot on location in Kennesaw, Georgia."
- "Back to the top" anchor link

---

## Shared Utilities to Create

### `src/lib/utils.ts`
```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### `src/lib/motion.ts`
Shared Framer Motion variants:
- `fadeUp`: opacity 0 to 1, y 20 to 0, duration 0.6
- `staggerContainer`: staggerChildren 0.1
- `viewportOnce`: `{ once: true, margin: "-100px" }`

---

## Hard Constraints (violating any of these fails the build)

1. **No em dashes** anywhere: not in copy, comments, or the README. Use commas, periods, or colons.
2. **No AI-tell copy.** Banned words: "delve," "seamless," "leverage," "passionate about," "in today's fast-paced world," "unlock," "elevate," "journey" (as career noun). No rule-of-three padding. Every line should sound like a specific 20-year-old who watches Sundance shorts and reads 10-Ks for fun.
3. **No gradients.** Flat color fields only.
4. **No stock imagery or emoji.** Placeholders are typographic or SVG compositions.
5. **No fabricated credentials.** Placeholder entries are marked `// TODO: Ansul`.
6. **No CMS, database, auth, or backend routes.**
7. **No template look.** If any section could pass for a default Tailwind portfolio template, redo it.
8. **Dependency ceiling:** only use packages already in package.json. Anything new requires written justification.
9. **Handwriting font (Caveat)** never used for body copy or headlines, only margin notes and doodle labels.
10. **No scroll-jacking, autoplay audio, or focus trapping** outside open modals.
11. **No parallax.**
12. **Zero TypeScript `any`.** All data files export typed interfaces.
13. **`prefers-reduced-motion`**: disable all non-essential animation, keep puzzle functional.
14. **Doodle cap**: maximum 2-3 hand-drawn elements per section. Hand-drawn SVGs must have genuinely irregular paths.

## Quality Targets

- `npm run build` with zero errors and zero warnings
- Lighthouse 95+ on Performance, Accessibility, Best Practices, SEO
- WCAG AA contrast (verify amber-on-ink for small text: bump size or weight where it fails)
- Semantic landmarks, one h1, logical heading order
- Visible focus rings in `--projector` color
- Responsive at 375px, 768px, 1280px, 1920px
- SEO metadata with Open Graph tags, sitemap.ts, robots.ts

## Voice Examples

**Good margin notes:** "start here" / "act three is the fun part" / "argue with me about these" / "the 7 year plan, roughly"
**Bad:** "Click to explore!" / "Check out my projects!" / "Fun fact!"

**Good project logline:** "Twelve Sundance shorts, one question: why do the best ones break the rules in the same three places?"
**Bad:** "A passionate deep-dive leveraging data-driven insights to explore the world of independent film."

**Puzzle win line:** "That's a wrap. 23 moves, 1:47. The director's cut is harder."

## Build Order

Work in this order. Run `npm run build` after each phase. Fix all errors before proceeding.

1. `src/lib/utils.ts` and `src/lib/motion.ts`
2. `src/components/ui/` (Kicker, Headline, Button, Tag, Annotation, MarginNote)
3. `src/components/layout/` (Nav, Footer, SectionShell)
4. `src/components/hero/Hero.tsx`
5. `src/components/projects/` (ProjectsSection, ProjectCard, ProjectModal)
6. `src/components/experience/` (ExperienceSection, ActsTimeline, ActPanel)
7. `src/components/personal/` (PersonalSection, FilmLog, InterestCard, DirectorsStatement)
8. `src/data/puzzle.ts` then `src/components/minigame/` (MinigameSection, PosterPuzzle, PuzzleTile, PosterImage, WinOverlay)
9. Rewrite `src/app/page.tsx` to assemble all sections
10. Add `src/app/sitemap.ts`, `src/app/robots.ts`
11. Write `README.md`
12. Final build verification and polish pass
