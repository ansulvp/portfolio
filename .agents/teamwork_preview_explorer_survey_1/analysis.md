# Section Structure, Content (R1) & Brand Copy Analysis Report

**Target Project**: Ansul Patel Cinematic Portfolio Website  
**Author**: Survey Explorer 1  
**Date**: 2026-07-28  
**Working Directory**: `C:\Users\Joe Mama\Documents\GitHub\website\.agents\teamwork_preview_explorer_survey_1`

---

## 1. Executive Summary & Core Objective

This report defines the structural architecture, component specifications, typed data models, scroll/navigation behavior, and copy guidelines for the **Cinematic Single-Page Portfolio (R1)** of **Ansul Patel**, a 20-year-old Finance sophomore at Kennesaw State University (KSU) bridging financial analysis with film, screenwriting, and narrative design.

The portfolio uses cinema as its narrative device:
- Sections are numbered as **reels** (`REEL 01` through `REEL 05`).
- Career progression is structured as **acts** (`ACT I`, `ACT II`, `ACT III`).
- Design borrows Dixie Chicken's kicker-headline structure and Weston Estate's director's marked-up script scrapbook aesthetic in a dark, cinema-at-night register.

---

## 2. Section-by-Section Structural Specifications (R1)

### Fixed Header Navigation (`<Navbar />`)
- **Positioning**: Fixed at top (`fixed top-0 left-0 right-0 z-50`).
- **Initial State**: Transparent background over dark Hero section.
- **Scrolled State**: Gains `--ink` background (`#141210`) with `backdrop-blur-md` and subtle bottom border after scrolling past hero (~80px).
- **Navigation Links**:
  1. `REEL 01` — Title Sequence (`#hero`)
  2. `REEL 02` — Filmography (`#projects`)
  3. `REEL 03` — The Acts (`#experience`)
  4. `REEL 04` — Off Screen (`#personal`)
  5. `REEL 05` — Intermission (`#intermission`)
- **Active Scroll Tracking**: Uses `IntersectionObserver` or scroll-position calculation to highlight the currently visible section in `--projector` amber with a small active indicator dot.
- **Mobile Menu**: Responsive hamburger dropdown / slide-out for viewports < 768px (`md`).

---

### REEL 01: Hero / "Title Sequence" (`#hero`)
- **Viewport**: Full viewport height (`min-h-screen`), centered flex/grid layout.
- **Background**: Ink (`#141210`).
- **Film Strip Divider**: Subtle repeating CSS sprocket-edge horizontal rule at the bottom boundary.
- **Elements**:
  1. **Reel Marker**: `REEL 01 // TITLE SEQUENCE` (small uppercase font in `--fog` gray).
  2. **Kicker**: `"A KENNESAW STATE PRODUCTION"` (uppercase, tracking-widest, `--projector` amber gold).
  3. **Main Headline**: `"ANSUL PATEL"` (clamped display serif, e.g. Fraunces, tight leading, staggered word-by-word Framer Motion reveal on load).
  4. **Subtitle**: `"Finance by day. Film by heart."`
  5. **Status Badge**: Pulsing amber indicator with label `"Now showing: Sophomore year"`.
  6. **Positioning Paragraph**: (Max 65ch width, neutral sans font e.g., Inter/DM Sans):
     > *"I study balance sheets at Kennesaw State and story structure everywhere else. I'm building toward a career where those two things stop being separate: production work that runs on real numbers, and stories told with real discipline. This site is the reel so far."*
  7. **Calls to Action (CTAs)**:
     - Primary CTA: `"View Filmography"` (Smooth scroll link to `#projects`, styled as prominent amber/ink button).
     - Secondary CTA: `"Direct Message"` (Link to `mailto:ansul@example.com` or contact handler, ghost button style).
  8. **Hand-Drawn Layer Integration** (Max 2-3 per section):
     - Annotation 1: Velvet-red (`#7A2E2E`) hand-drawn circle SVG animating around the word `"heart"` in the subtitle.
     - Annotation 2: Sketched SVG arrow with handwritten Caveat label `"start here"` pointing toward the primary CTA.

---

### REEL 02: Projects / "The Filmography" (`#projects`)
- **Background**: Ink (`#141210`).
- **Header Pattern**:
  - Marker: `REEL 02 // THE FILMOGRAPHY`
  - Kicker: `"SELECTED WORKS & DEEP DIVES"`
  - Headline: `"The Filmography"` (Large display serif)
- **Grid Layout**: 2 columns on desktop (`lg:grid-cols-2`), 1 column on mobile.
- **Card Design ("One-Sheet" Poster Style)**:
  - Aspect ratio: Tall (e.g. 3:4 or 4:5 aspect ratio).
  - Dark container with subtle border (`--fog` / `--ink` border), hover lift animation.
  - Display serif project title.
  - Project year badge (e.g. `2025`, `2026`).
  - One-line punchy logline.
  - MPAA-style category tag badges: `FILM`, `FINANCE`, `WRITING`, `SYSTEMS` (boxed uppercase tags).
  - `"Inspect Call Sheet"` CTA trigger for detail view modal.
- **Modal Detail View (`<ProjectModal />`)**:
  - Opens on card click with backdrop overlay.
  - Accessible dialog (`aria-modal="true"`, focus ring, ESC key handler, focus trap).
  - Displays: Full title, category tags, release year, detailed description, process notes, tools/technologies used, and optional project link / repo URL.
- **Typed Local Data (`src/data/projects.ts`)**:
  - Exported type `Project`.
  - Ship with 4 placeholder projects:
    1. **Sundance Analysis Series**: Independent film structure and breakdown. Tag: `FILM`.
    2. **Feature Screenplay Draft**: Narrative feature screenplay draft and craft study. Tag: `WRITING`.
    3. **Personal Finance System**: Balance sheet modeling and long-horizon investment planning tool. Tag: `FINANCE`.
    4. **LinkedIn Outreach Workflow**: Entertainment networking and internship outreach tracker. Tag: `SYSTEMS`.
- **Hand-Drawn Layer**:
  - Caveat margin note: `"argue with me about these"` rotated 2 degrees.
  - Rough-notation underline on headline word `"Filmography"`.

---

### REEL 03: Work Experience / "The Acts" (`#experience`)
- **Background**: Ink (`#141210`).
- **Header Pattern**:
  - Marker: `REEL 03 // WORK EXPERIENCE`
  - Kicker: `"A THREE-ACT STRUCTURE"`
  - Headline: `"The Acts"`
- **Timeline Architecture**:
  - Desktop (`md:` and above): Horizontal sequence flow across 3 act cards.
  - Mobile (`< md`): Vertical timeline stack with connecting spine line.
- **Three Required Acts**:
  - **ACT I — Setup: Pre-KSU Origins**: Early narrative exploration, foundation in finance and storytelling prior to college.
  - **ACT II — Rising Action: Kennesaw State University**: Current sophomore work, finance coursework, modeling certifications, production/event roles.
  - **ACT III — The Pursuit: Forward Motion & Industry Target**: Entertainment industry outreach, target internships in financial planning & coverage, creative production strategy.
- **Content Structure per Act Card**:
  - Act Title & Subtitle (`ACT I`, `ACT II`, `ACT III`).
  - Role / Position Title.
  - Timeline Date Range (e.g., `2022 - 2024`, `2024 - PRESENT`, `2026 & BEYOND`).
  - Bulleted achievements/responsibilities (concrete details, no corporate buzzwords).
  - Key Structural Takeaway box: `"What this act set up:"` (Narrative bridge explaining how this phase builds toward his dual finance/film career).
- **Resume PDF Download**:
  - Button styled as `"Full script (PDF)"` linking to `/resume.pdf`.
- **Data Compliance**:
  - `src/data/experience.ts` exporting typed array with `// TODO: Ansul` comments for easy user modification.
- **Hand-Drawn Layer**:
  - Handwritten Caveat note: `"act three is the fun part"` beside ACT III.

---

### REEL 04: Personal / "Off Screen" (`#personal`)
- **Background**: Tonal shift to **Cream background (`--screen`, `#F5EFE4`)** with near-black ink text (`#141210`).
- **Header Pattern**:
  - Marker: `REEL 04 // PERSONAL` (amber gold or warm ink)
  - Kicker: `"OFF SCREEN & ON RECORD"`
  - Headline: `"Behind the Scenes"` (Large display serif in dark ink)
- **Three Content Blocks**:
  1. **Film Log ("Now Showing")**:
     - Last 5 films watched by Ansul.
     - Custom projector-reel icon rating system (1 to 5 reel SVG icons instead of star ratings).
     - Hot takes / concise mini-reviews for each film (cinephile register, e.g. commentary on pacing, score, third-act choices).
  2. **Interest Cards ("Recurring Motifs")**:
     - 4 thematic cards: *Sundance Shorts*, *Screenwriting Craft*, *Narrative Design*, *Personal Investment Strategy*.
     - **Scrapbook Styling Treatment**:
       - Slight deterministic rotation per card (-3deg, 2deg, -2deg, 3deg).
       - Pseudo-element tape strips on top corners (translucent cream/gold tape effect).
       - Irregular SVG wavy frame borders around each card.
  3. **Director's Statement**:
     - First-person statement paragraph outlining Ansul's 6-7 year vision.
     - Bridges financial modeling at KSU with creative producing and script coverage.
- **Hand-Drawn Layer**:
  - Handwritten Caveat margin note: `"the 7 year plan, roughly"` beside Director's Statement.

---

### REEL 05: Minigame / "Intermission" (`#intermission`)
- **Background**: Ink (`#141210`).
- **Header Pattern**:
  - Marker: `REEL 05 // INTERMISSION`
  - Kicker: `"TAKE A BREAK"`
  - Headline: `"The Poster Puzzle"`
- **Component**: Interactive drag-and-drop puzzle (covered in R3 spec). Connected cleanly via anchor links.

---

### Footer / "End Credits" (`#credits`)
- **Background**: Ink (`#141210`), dark credit-roll theme.
- **Typography & Styling**: Centered credits styling, clean display serif headers with muted gray secondary text.
- **Content**:
  - Main Title Line: `"Written, produced, and lived by ANSUL PATEL."`
  - Secondary Location Sign-off: `"Shot on location in Kennesaw, Georgia."`
  - Links:
    - LinkedIn (`https://linkedin.com/in/...`)
    - Email (`mailto:ansul@example.com`)
    - Full Script (`/resume.pdf`)
  - Utility Link: `"Back to top ↑"` (Smooth scrolls to `#hero`).

---

## 3. Data Models & TypeScript Interfaces

All data must originate from typed local TypeScript files in `src/data/`. Below are the required export interfaces:

```typescript
// src/data/projects.ts
export type CategoryTag = 'FILM' | 'FINANCE' | 'WRITING' | 'SYSTEMS';

export interface Project {
  id: string;
  title: string;
  year: string;
  category: CategoryTag;
  logline: string;
  description: string;
  processNotes: string;
  tools: string[];
  link?: string;
  githubUrl?: string;
}

// src/data/experience.ts
export interface Act {
  actNumber: 'ACT I' | 'ACT II' | 'ACT III';
  title: string;
  subtitle: string;
  period: string;
  location: string;
  role: string;
  bullets: string[];
  setupTakeaway: string;
}

// src/data/personal.ts
export interface FilmLogEntry {
  id: string;
  title: string;
  director: string;
  year: number;
  rating: number; // 1-5 projector reels
  hotTake: string;
  dateWatched: string;
}

export interface InterestCard {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  rotationDegrees: number; // -3 to 3
}
```

---

## 4. Copy Guidelines, Voice Framework & Constraints

### 4.1 Ansul Patel Brand Persona
- **Age/Year**: 20-year-old Finance sophomore at Kennesaw State University.
- **Core Duality**: Finance student who understands story structure; storyteller who understands balance sheets.
- **Career Intent**: Creative production with operational & financial rigor; entertainment industry internships.
- **Voice Register**: Warm, unhurried, intelligent cinephile, director's notebook self-talk.

### 4.2 Approved Voice Examples
| Context | Approved Example | Why It Works |
|---|---|---|
| Hero Subtitle | `"Finance by day. Film by heart."` | Punchy, clear thesis |
| Hero Paragraph | `"I study balance sheets at Kennesaw State and story structure everywhere else. I'm building toward a career where those two things stop being separate: production work that runs on real numbers, and stories told with real discipline. This site is the reel so far."` | Natural, authentic, no hype |
| Project Logline | `"Twelve Sundance shorts, one question: why do the best ones break the rules in the same three places? Notes, timestamps, and a running argument with myself."` | Specific, curious, engaging |
| Margin Notes | `"start here"`, `"act three is the fun part"`, `"argue with me about these"`, `"the 7 year plan, roughly"` | Casual notebook annotations |
| Status Badge | `"Now showing: Sophomore year"` | Fits cinema metaphor |

### 4.3 Strictly Banned Copy & Patterns (Constraint R5)
1. **NO EM DASHES**: Absolute rule (`—` forbidden). Use commas, periods, or colons.
2. **Banned AI/Corporate Buzzwords**:
   - `delve`
   - `seamless`
   - `leverage`
   - `passionate` / `passionate about`
   - `in today's fast-paced world`
   - `unlock`
   - `elevate`
   - `journey` (as a noun for career)
3. **Banned Rhetorical Patterns**:
   - Rule-of-three sentence padding (e.g. "innovative, dynamic, and passionate").
   - Generic portfolio clichés ("Welcome to my digital garden", "Crafting experiences").
   - Generic margin notes ("Click here!", "Check this out!", "Fun fact!").

---

## 5. Design Tokens Matrix (R1 Perspective)

| Token Name | CSS Variable | Hex Code | R1 Usage |
|---|---|---|---|
| Near-Black Warm Charcoal | `--ink` | `#141210` | Main site background, text on cream section |
| Warm Cream | `--screen` | `#F5EFE4` | Personal section background, main text on ink |
| Amber Gold | `--projector` | `#E0A83E` | Kickers, links, active nav dot, status badge |
| Deep Theater Red | `--velvet` | `#7A2E2E` | Hand-drawn circle on "heart", rare accent |
| Muted Warm Gray | `--fog` | `#8A857C` | Subtitles, reel markers, card borders, dates |

---

## 6. Comprehensive Verification Checklist for R1

- [ ] All 5 sections + Footer render sequentially on single page
- [ ] Fixed nav bar blur & active section scroll indicator work smoothly
- [ ] Hero contains exact positioning copy, status badge, word reveal, 2 CTAs
- [ ] Filmography displays 4 one-sheet cards with category tags & modal detail view
- [ ] Experience renders 3 Acts (ACT I, ACT II, ACT III) horizontal on desktop, vertical on mobile
- [ ] Resume download button exists and links to `/resume.pdf`
- [ ] Personal section uses cream background (`--screen`) with film log, interest cards, director's statement
- [ ] Interest cards feature deterministic rotation, tape strips, and wavy SVG borders
- [ ] Footer displays credits byline, location sign-off, contact links, back-to-top
- [ ] Zero em dashes across all data files and text content
- [ ] Zero banned buzzwords present in copy
