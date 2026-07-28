# Original User Request

## 2026-07-28T04:17:15Z

<USER_REQUEST>
Build a cinematic personal portfolio website for Ansul Patel, a 20-year-old Finance sophomore at Kennesaw State University who bridges financial analysis with film, screenwriting, and narrative design. The site uses film as its framing device: sections are numbered as "reels," experience is told in "acts," and the whole page reads like a title sequence, feature, and credits rolled into one. The design translates two references into a cinema-at-night register: dixiechicken.com's storytelling-first structure (decade timeline, kicker-headline pattern, personality in microcopy, warm and unhurried tone) and westonestate.co's hand-drawn scrapbook energy (doodled annotations, margin notes, taped-photo treatments, VHS-archive warmth) reinterpreted as a director's marked-up shooting script.

Working directory: C:\Users\Joe Mama\Documents\GitHub\website
Integrity mode: development

> [!IMPORTANT]
> **The working directory contains an existing project. Wipe all files except `.git/` before scaffolding.** Start completely fresh with TypeScript.

## Design and Brand Context

### Who Ansul is (drives all copy and design decisions)

Ansul is a storyteller who understands money, and a finance student who understands story. He studies balance sheets at KSU and story structure everywhere else: Sundance shorts, directing technique, narrative pacing, screenwriting craft. He is actively networking on LinkedIn for entertainment-industry internships and runs a personal long-horizon investment plan. His brand is "creative with operational rigor." The site must make a stranger feel that duality in under ten seconds.

### Palette (cinema at night, flat colors only, no gradients)

| Token | Hex | Usage |
|---|---|---|
| `--ink` | #141210 | Near-black warm charcoal. Primary background |
| `--screen` | #F5EFE4 | Warm cream. Primary text on dark; background for the Personal section |
| `--projector` | #E0A83E | Amber gold. Accents, links, active states, kickers |
| `--velvet` | #7A2E2E | Deep theater-curtain red. Sparingly for emphasis |
| `--fog` | #8A857C | Muted warm gray. Secondary text |

### Typography

- Display headlines: clamped large serif (e.g. Fraunces), tight leading
- Kickers: small, uppercase, wide letter-spacing, `--projector` color
- Body: neutral sans (e.g. Inter or DM Sans), relaxed leading, max-width 65ch
- Annotations ONLY: one handwriting font (e.g. Caveat), used exclusively for margin notes and doodle labels

### Recurring design patterns

- Every section opens with the Dixie Chicken kicker-headline pattern: small amber kicker, then a massive serif headline
- Section numbers as reel markers: "REEL 01," "REEL 02," etc.
- Film-strip sprocket-edge horizontal rules between sections (CSS repeating pattern, subtle)
- Hand-drawn layer (capped at 2-3 elements per section): rough-notation scroll-triggered effects on headline words, handwritten Caveat margin notes rotated 2-4 degrees, sketched SVG arrows/circles with genuinely irregular paths
- Very subtle film-grain overlay (CSS noise, under 5% opacity)

### Voice examples (target register for all copy)

**Hero copy register:**
"I study balance sheets at Kennesaw State and story structure everywhere else. I'm building toward a career where those two things stop being separate: production work that runs on real numbers, and stories told with real discipline. This site is the reel so far."

**Good project logline:** "Twelve Sundance shorts, one question: why do the best ones break the rules in the same three places? Notes, timestamps, and a running argument with myself."
**Bad (banned):** "A passionate deep-dive leveraging data-driven insights to explore the world of independent film."

**Good margin notes:** "start here" / "act three is the fun part" / "argue with me about these" / "the 7 year plan, roughly"
**Bad:** "Click to explore!" / "Check out my projects" / "Fun fact!"

**Banned words/patterns in all site text:** "delve," "seamless," "leverage," "passionate about," "in today's fast-paced world," "unlock," "elevate," "journey" as a noun for career, rule-of-three sentence padding, em dashes, and any sentence that could appear on ten thousand other portfolios.

## Requirements

### R1. Cinematic Single-Page Portfolio

A Next.js 15+ (App Router, TypeScript strict mode) single-page site with five content sections plus a credits-style footer, all connected by anchor navigation with a fixed nav bar that highlights the active section on scroll. The five sections, in order:

1. **Hero / "Title Sequence"** (full viewport, ink background): kicker "A KENNESAW STATE PRODUCTION," staggered word-by-word headline reveal "ANSUL PATEL" with subtitle "Finance by day. Film by heart.", positioning paragraph, two CTAs (view work + mailto contact), and a pulsing amber "Now showing: Sophomore year" status badge. Hand-drawn layer: a velvet-red circle animates around "heart," a sketched arrow with "start here" label points to the primary CTA.

2. **Projects / "The Filmography"**: grid of project cards styled like film one-sheets (tall aspect ratio, display serif title, one-line logline, year, MPAA-style category tags: "FILM," "FINANCE," "WRITING," "SYSTEMS"). Clicking opens a detail view with full description, process notes, tools, and optional link. Ship with 4 placeholder projects matching his real interests (Sundance analysis series, screenplay in progress, personal finance system, LinkedIn outreach system). Data-driven from typed local files.

3. **Work Experience / "The Acts"**: timeline labeled ACT I (setup: pre-KSU origins), ACT II (rising action: current part-time role + coursework + certifications), ACT III (the pursuit: internship targets, networking, forward motion). Horizontal on desktop, vertical on mobile. Each act expands with role, dates, bullets, and a "what this act set up" takeaway. Includes a "Full script (PDF)" resume download button (placeholder PDF). Placeholder entries marked `// TODO: Ansul`.

4. **Personal / "Off Screen"**: contrast section on cream background with ink text. Three blocks: a film log ("Now Showing": last 5 films with hot takes and projector-reel ratings instead of stars), interest cards ("Recurring Motifs": Sundance shorts, screenwriting, narrative design, personal finance), and a "Director's Statement" first-person paragraph about the 6-7 year plan. Interest cards get scrapbook treatment: deterministic slight rotation per card, pseudo-element tape strips, SVG wavy borders.

5. **Minigame / "Intermission"**: drag-and-drop tile puzzle (see R3).

6. **Footer / "End Credits"**: "Written, produced, and lived by ANSUL PATEL." Links to LinkedIn, email, resume. Sign-off: "Shot on location in Kennesaw, Georgia." Back-to-top link.

Styling via Tailwind CSS v4 with all design tokens as CSS variables. Motion via Framer Motion (scroll-linked reveals, load animation). Icons via lucide-react, used sparingly. Content from typed local data files (no CMS, no backend). No stock images, no emoji. Placeholders are typographic or SVG compositions.

### R2. Hand-Drawn Annotation Layer

The Weston Estate scrapbook energy is implemented through a "director's marked-up script" metaphor. This includes:

- **rough-notation** library for scroll-triggered underlines, circles, and boxes on key headline words (animate once on viewport entry)
- Handwritten **margin notes** in Caveat font, rotated 2-4 degrees, positioned beside sections
- Custom **SVG doodles** (arrows, asterisks, scribbles) with genuinely irregular hand-drawn paths (variable curvature, rounded line caps, not geometric shapes with a filter)
- **Scrapbook card treatment** in the Personal section: deterministic rotation (-3 to 3 degrees), tape-strip pseudo-elements, wavy SVG frame borders

Build shared `<Annotation>` and `<MarginNote>` components to keep style consistent. Cap at 2-3 hand-drawn elements per section maximum. All doodle animations respect `prefers-reduced-motion` (hide animation, keep static presence).

### R3. Drag-and-Drop Tile Puzzle Minigame

A tile-swap puzzle using @dnd-kit/core + @dnd-kit/sortable. The puzzle image is a CSS/SVG-composed "ANSUL PATEL: THE MOTION PICTURE" movie poster (no external image dependency). Requirements:

- 3x3 grid (default) with a 4x4 "Director's Cut" toggle
- Tiles shuffle on mount to a guaranteed-solvable, not-already-solved arrangement
- Tiles show lift shadow and slight scale while dragging; drops animate with a spring
- Move counter increments per swap; timer starts on first move
- Win overlay when all tiles match home position: poster scales up, grain flickers, displays "That's a wrap. [moves] moves, [time]." plus "Play again" button
- Best score (fewest moves per difficulty) persisted in localStorage, SSR-guarded
- Accessible: pointer + keyboard dnd-kit sensors, 44px minimum tile hit targets on mobile, no scroll-jacking during drag
- Fully playable at 375px viewport width via touch

### R4. Production Quality

- Lighthouse scores >= 95 across Performance, Accessibility, Best Practices, and SEO
- WCAG AA contrast compliance (specifically verify amber-on-ink for small text)
- Semantic HTML landmarks, one h1, logical heading hierarchy
- Visible `--projector`-colored focus rings on all interactive elements
- Alt text on all images/SVGs
- Responsive at 375px, 768px, 1280px, and 1920px
- Zero TypeScript `any` types
- SEO: metadata in layout with title, description, Open Graph tags; sitemap and robots files
- `prefers-reduced-motion`: disable all non-essential animation, keep puzzle functional
- Clean `npm run build` with zero errors/warnings
- README with instructions for Ansul: which data files to edit, how to add projects, how to deploy to Vercel

### R5. Constraint Compliance

These are hard rules that must not be violated:

- No em dashes anywhere (copy, comments, README). Use commas, periods, or colons
- No banned AI-tell words (see voice examples above)
- No gradients. Flat color fields only
- No stock imagery or emoji
- No fabricated credentials, employers, awards, or metrics
- No CMS, database, auth, or backend routes
- No template look: if any section could be mistaken for a default Tailwind portfolio template, it fails
- Dependency ceiling: framer-motion, @dnd-kit packages, lucide-react, rough-notation, @vercel/analytics. Anything beyond requires written justification
- Handwriting font never used for body copy or headlines
- No scroll-jacking, autoplay audio, or focus trapping outside open modals
- No parallax

## Acceptance Criteria

### Build and Type Safety
- [ ] `npm run build` completes with zero errors and zero warnings
- [ ] Zero uses of TypeScript `any` in the entire codebase (`grep -r "any" --include="*.ts" --include="*.tsx"` returns zero hits in type positions)
- [ ] All data files export named TypeScript interfaces

### Structure and Navigation
- [ ] All five sections (Hero, Projects, Experience, Personal, Minigame) plus Footer render on a single page
- [ ] Fixed nav bar with links to each section; active link updates on scroll
- [ ] Nav gains background + blur after scrolling past the hero
- [ ] Anchor links (/#projects, /#experience, etc.) scroll to correct sections

### Visual Design System
- [ ] Every section opens with the kicker-headline pattern (small amber kicker above large serif headline)
- [ ] Every section has a "REEL 0X" marker
- [ ] Hero has a staggered word-by-word Framer Motion text reveal on load
- [ ] Experience uses ACT I / ACT II / ACT III labels (not just dates)
- [ ] Experience timeline is horizontal on desktop, vertical on mobile
- [ ] Personal section uses cream/`--screen` background (tonal shift from rest of site)
- [ ] Personal section interest cards have deterministic rotation, tape strips, and wavy borders
- [ ] No gradients anywhere in the rendered page
- [ ] Film-grain CSS overlay present at low opacity

### Hand-Drawn Layer
- [ ] rough-notation effects animate on at least 3 headline words across the site (one per section minimum)
- [ ] Handwritten margin notes in Caveat font appear beside at least 3 sections
- [ ] At least one custom SVG doodle (arrow, asterisk, or circle) present
- [ ] No section has more than 3 hand-drawn elements
- [ ] Caveat font is never used for body copy or headlines

### Minigame
- [ ] 3x3 puzzle grid renders with draggable tiles
- [ ] 4x4 "Director's Cut" toggle switches grid size
- [ ] Tiles are shuffled to a solvable, not-already-solved state on mount
- [ ] Move counter displays and increments on each tile swap
- [ ] Timer starts on first move and runs until completion
- [ ] Win overlay displays with move count and time when puzzle is solved
- [ ] Best scores persist in localStorage across page reloads
- [ ] Puzzle is playable on a 375px-wide viewport using touch
- [ ] Keyboard navigation works for tile interaction

### Accessibility
- [ ] `prefers-reduced-motion` disables non-essential animations; puzzle remains functional
- [ ] Visible focus rings (amber/`--projector`) on all interactive elements
- [ ] Exactly one h1 on the page with logical heading hierarchy (h2, h3, etc.)
- [ ] All decorative SVGs have appropriate aria-hidden; meaningful images have alt text

### Responsive
- [ ] Page renders correctly at 375px (phone), 768px (tablet), 1280px (laptop), and 1920px (desktop)
- [ ] Puzzle tiles meet 44px minimum hit target at 375px
- [ ] Experience timeline changes orientation at md breakpoint

### Copy and Content
- [ ] None of these words appear in rendered site copy: "delve," "seamless," "leverage," "passionate," "unlock," "elevate," "journey" (as career noun)
- [ ] No em dashes in any `.ts`, `.tsx`, `.css`, `.md` file
- [ ] Placeholder data entries include `// TODO: Ansul` comments
- [ ] README.md exists with content-editing instructions and Vercel deployment steps
- [ ] Resume download link exists (placeholder PDF in `/public`)

## Verification Protocol

After the build is complete, run an independent agent-as-judge review using this rubric. The reviewing agent must NOT be the same agent that built the section under review.

### Visual Design Review (agent opens dev server and inspects)
| Criterion | Pass condition |
|---|---|
| Cinema-at-night feel | Page reads as authored/cinematic, not as a SaaS template or a default Tailwind starter |
| Kicker-headline pattern | Every section opens with a small amber kicker above a massive serif headline |
| Color compliance | Only the five palette colors (ink, screen, projector, velvet, fog) plus black/white appear; no gradients |
| Typography hierarchy | Clear distinction between display, kicker, body, and annotation type; heading scale feels cinematic |
| Hand-drawn layer | Doodles feel genuinely hand-drawn, not geometric; present but restrained (2-3 per section max) |
| Personal section contrast | Cream background creates a clear tonal shift from the rest of the page |
| Scrapbook cards | Interest cards show rotation, tape, and wavy borders; feel like pinned scrapbook items |

### Copy Review (agent reads all rendered text)
| Criterion | Pass condition |
|---|---|
| Voice | Copy sounds like a specific 20-year-old cinephile, not like marketing boilerplate |
| Banned words | Zero instances of any banned word or pattern from R5 |
| Em dashes | Zero em dashes in any file |
| Margin notes | Read as casual self-talk ("argue with me"), not as UI labels ("Click here!") |
| Specificity | Project loglines, act descriptions, and the director's statement contain concrete details, not vague abstractions |

### Minigame Review (agent plays the puzzle)
| Criterion | Pass condition |
|---|---|
| Playability | Puzzle can be solved by dragging tiles to swap positions |
| Solvability | Shuffled state is always solvable (test 5 reshuffles) |
| Win detection | Correct arrangement triggers the win overlay with move count and time |
| Difficulty toggle | Switching to 4x4 produces a larger, functional grid |
| Persistence | Best score survives a page reload |

### Responsive Review (agent checks 375px and 1280px)
| Criterion | Pass condition |
|---|---|
| Mobile nav | Navigation is accessible and usable at 375px |
| Mobile puzzle | Tiles are large enough to tap (>= 44px) and dragging works |
| Mobile timeline | Experience timeline is vertical at mobile widths |
| Desktop layout | Two-column project grid renders; timeline is horizontal |
</USER_REQUEST>
