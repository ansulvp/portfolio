# Project: Ansul Patel's Cinematic Portfolio Website

## Architecture
Next.js 15+ (App Router, TypeScript strict mode) single-page portfolio application. Responsive across 375px, 768px, 1280px, and 1920px. Styled with Tailwind CSS v4 using CSS variable design tokens. Motion powered by Framer Motion and rough-notation. Minigame powered by @dnd-kit. Content driven by typed local data files.

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Wiping & Scaffolding | Wipe working directory except .git/ & .agents/, scaffold Next.js 15+ TS, Tailwind v4, dependencies | M1 | survey |
| 2 | Design System & Tokens | CSS variables (--ink, --screen, --projector, --velvet, --fog), fonts (Fraunces, DM Sans, Caveat), film grain, sprocket dividers | M1 | survey |
| 3 | Data Schemas | Typed interfaces in src/data/ (projects.ts, experience.ts, personal.ts) with // TODO: Ansul markers | M1 | survey |
| 4 | Fixed Navbar | Scroll tracking active section, blur backdrop post-hero, smooth anchor links | M2 | survey |
| 5 | Hero Section | REEL 01, "A KENNESAW STATE PRODUCTION", word-by-word reveal "ANSUL PATEL", subtitle, CTAs, status badge, circle/arrow annotations | M2 | survey |
| 6 | Projects Section | REEL 02, film one-sheet cards, 2-col desktop, 4 placeholder projects, modal detail view, rough-notation title highlight | M3 | survey |
| 7 | Experience Section | REEL 03, ACT I / ACT II / ACT III timeline, desktop horizontal / mobile vertical, PDF download button, margin notes | M4 | survey |
| 8 | Personal Section | REEL 04, cream background shift, Film Log (projector ratings), Scrapbook Interest Cards (tape, rotation, wavy borders), Director's Statement | M5 | survey |
| 9 | Tile Minigame | REEL 05, @dnd-kit sortable tile swap puzzle, SVG poster, 3x3 default, 4x4 Director's Cut toggle, solvable shuffle, win overlay, localStorage best score | M6 | survey |
| 10 | Footer & Credits | "Written, produced, and lived by ANSUL PATEL.", social/contact links, location sign-off, back-to-top button | M7 | survey |
| 11 | Production & Quality | SEO metadata, sitemap/robots, WCAG AA amber focus rings, prefers-reduced-motion, zero any, zero em dashes, zero banned words, README.md | M7 | survey |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Workspace Setup & Core Architecture | Wiping, Next.js 15 TS setup, CSS tokens, fonts, film overlays, typed data schemas | None | IN_PROGRESS |
| M2 | Navigation & Hero (REEL 01) | Navbar with active scroll tracking, Hero title sequence, word reveal, CTAs, hero annotations | M1 | PLANNED |
| M3 | Projects Filmography (REEL 02) | One-sheet grid, project detail modal, 4 typed project items, annotations | M1 | PLANNED |
| M4 | Experience Acts (REEL 03) | ACT I-III timeline, horizontal/vertical layouts, resume PDF link, margin notes | M1 | PLANNED |
| M5 | Personal Off Screen (REEL 04) | Cream tonal section shift, Film Log, Scrapbook interest cards, Director's Statement | M1 | PLANNED |
| M6 | Minigame Intermission (REEL 05) | @dnd-kit tile puzzle, SVG movie poster, 3x3 & 4x4 modes, win overlay, score persistence | M1 | PLANNED |
| M7 | End Credits Footer & Production Quality | Footer, SEO, sitemap/robots, WCAG AA, reduced motion, strict audit (no em dashes/banned words/any), README | M2, M3, M4, M5, M6 | PLANNED |

## Interface Contracts
### Navbar ↔ Page
- Active section state: `'hero' | 'projects' | 'experience' | 'personal' | 'minigame'`
- Scroll observer updating active state on intersection threshold 0.3.

### Projects Data ↔ Project Modal
- `interface Project { id: string; title: string; logline: string; year: string; tags: ('FILM'|'FINANCE'|'WRITING'|'SYSTEMS')[]; description: string; processNotes: string; tools: string[]; link?: string; }`

### Experience Data ↔ Timeline
- `interface Act { actNumber: 'ACT I' | 'ACT II' | 'ACT III'; actTitle: string; role: string; period: string; bullets: string[]; takeaway: string; }`

### Personal Data ↔ Scrapbook & Film Log
- `interface FilmEntry { title: string; year: number; director: string; rating: number; hotTake: string; }`
- `interface InterestCard { id: string; title: string; description: string; rotationDeg: number; }`

### Minigame State ↔ localStorage
- Storage key: `ansul_puzzle_best_scores`
- Schema: `{ '3x3': { moves: number; seconds: number } | null; '4x4': { moves: number; seconds: number } | null }`

## Code Layout
```
src/
├── app/
│   ├── layout.tsx (Fonts, SEO metadata, FilmGrainOverlay)
│   ├── page.tsx (Single-page aggregator)
│   ├── globals.css (Tailwind v4, CSS variables, film grain & sprocket styles)
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── FilmStripDivider.tsx
│   │   └── FilmGrainOverlay.tsx
│   ├── sections/
│   │   ├── HeroSection.tsx
│   │   ├── ProjectsSection.tsx
│   │   ├── ExperienceSection.tsx
│   │   ├── PersonalSection.tsx
│   │   └── MinigameSection.tsx
│   ├── ui/
│   │   ├── SectionHeader.tsx (Dixie Chicken kicker + serif headline)
│   │   ├── RoughNotationWrapper.tsx
│   │   ├── MarginNote.tsx
│   │   ├── DoodleCircle.tsx
│   │   ├── DoodleArrow.tsx
│   │   ├── ProjectCard.tsx
│   │   ├── ProjectModal.tsx
│   │   └── ScrapbookCard.tsx
│   └── minigame/
│       ├── TilePuzzle.tsx
│       ├── PuzzleTile.tsx
│       ├── MoviePosterSvg.tsx
│       ├── WinOverlay.tsx
│       └── puzzleUtils.ts
├── data/
│   ├── projects.ts
│   ├── experience.ts
│   └── personal.ts
└── lib/
    └── utils.ts
public/
└── resume.pdf (Placeholder PDF)
```
