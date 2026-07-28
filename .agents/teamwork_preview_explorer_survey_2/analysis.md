# Visual Design System & Hand-Drawn Annotation Layer (R2) Technical Analysis

**Target Project:** Ansul Patel's Cinematic Portfolio Website  
**Author:** Survey Explorer 2  
**Working Directory:** `C:\Users\Joe Mama\Documents\GitHub\website\.agents\teamwork_preview_explorer_survey_2`  
**Date:** July 28, 2026  

---

## 1. Executive Summary

This document presents the complete technical architecture and specification for **R2: Visual Design System & Hand-Drawn Annotation Layer** for Ansul Patel's portfolio website. 

The site bridges financial analysis with film production using a **cinema-at-night** framing device. The visual language blends two core references:
1. **Dixie Chicken (`dixiechicken.com`)**: Storytelling-first structure, decade reel timeline, kicker-headline typography, warm unhurried tone, personality in microcopy.
2. **Weston Estate (`westonestate.co`)**: Hand-drawn scrapbook energy (margin notes, scribbles, tape strips, VHS warmth) reinterpreted as a **director's marked-up shooting script**.

### Critical Hard Constraints
- **Flat Colors ONLY**: Zero gradients anywhere on the site.
- **Strict Color Tokens**: Only `--ink` (`#141210`), `--screen` (`#F5EFE4`), `--projector` (`#E0A83E`), `--velvet` (`#7A2E2E`), `--fog` (`#8A857C`), plus pure white/black where required.
- **Font Restrictions**: `Fraunces` for display headlines, `DM Sans` (or `Inter`) for neutral body copy, `Caveat` for annotations ONLY. `Caveat` must NEVER be used for body text or headlines.
- **Hand-Drawn Element Cap**: Maximum **2-3 hand-drawn elements per section**.
- **No Em Dashes**: Zero em dashes (`—`) in code, copy, README, or comments.
- **Accessibility & Performance**: WCAG AA contrast compliance, explicit high-visibility `--projector` focus rings, full `prefers-reduced-motion` support, and zero performance regression from CSS noise overlay (<5% opacity).

---

## 2. Color Palette & Design Tokens Architecture

### 2.1 Palette Tokens Definition

The palette evokes an atmospheric movie theater experience (dark auditorium, luminous projection screen, warm amber status lights, velvet curtains).

| Token Name | Hex Code | Role / Usage | WCAG AA Contrast on `--ink` |
|---|---|---|---|
| `--ink` | `#141210` | Near-black warm charcoal. Primary background across Hero, Projects, Experience, Puzzle, Footer. | N/A (Background) |
| `--screen` | `#F5EFE4` | Warm cream. Primary text color on dark reels; full background color for Personal ("Off Screen") section. | 17.2:1 (AAA Pass) |
| `--projector` | `#E0A83E` | Amber gold. Kicker subtitles, active nav links, focus rings, rough-notation underlines, project tags. | 8.65:1 (AAA Pass) |
| `--velvet` | `#7A2E2E` | Deep theater-curtain red. Used sparingly for high-impact emphasis (e.g. circle doodle on "heart"). | 2.1:1 on `--ink` (Use only for decorative SVGs or large text on `--screen`) |
| `--fog` | `#8A857C` | Muted warm gray. Secondary body text, dates, loglines, subtle borders. | 4.96:1 (AA Pass for normal text) |

### 2.2 Tailwind CSS v4 Theme Integration

Tailwind CSS v4 introduces CSS-first configuration via `@theme` directives. The tokens will be exposed both as Tailwind utility classes (`bg-ink`, `text-screen`, `border-projector`, etc.) and root CSS variables.

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-ink: #141210;
  --color-screen: #F5EFE4;
  --color-projector: #E0A83E;
  --color-velvet: #7A2E2E;
  --color-fog: #8A857C;

  --font-serif: var(--font-fraunces), Georgia, serif;
  --font-sans: var(--font-dm-sans), system-ui, sans-serif;
  --font-handwriting: var(--font-caveat), cursive;
}

:root {
  --ink: #141210;
  --screen: #F5EFE4;
  --projector: #E0A83E;
  --velvet: #7A2E2E;
  --fog: #8A857C;
}
```

### 2.3 Strict "No Gradient" Rule Verification
- Tailwind v4 utility background images must omit all `bg-gradient-to-*` utilities.
- CSS classes must explicitly declare `background-color: var(--token)` or flat color hexes.
- Card borders, overlays, and button states must use solid borders or flat hover color transitions (`transition-colors duration-200 bg-[var(--projector)] text-[var(--ink)]`).

---

## 3. Typography Architecture & Section Header Pattern

### 3.1 Font Loading Setup (`app/layout.tsx`)

Using Next.js `next/font/google` for optimal web font loading, zero layout shift (CLS), and local self-hosting.

```tsx
// app/layout.tsx
import { Fraunces, DM_Sans, Caveat } from 'next/font/google';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  display: 'swap',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} ${caveat.variable}`}>
      <body className="bg-ink text-screen font-sans antialiased selection:bg-projector selection:text-ink">
        {children}
      </body>
    </html>
  );
}
```

### 3.2 Dixie Chicken Kicker-Headline Pattern

Every section opens with a unified structure:
1. **Reel Marker**: Small muted indicator (e.g., `REEL 01`, `REEL 02`).
2. **Kicker**: Small, uppercase, wide letter-spacing, `--projector` amber color.
3. **Display Headline**: Massive serif headline in `Fraunces` with tight leading.

```tsx
// components/ui/SectionHeader.tsx
interface SectionHeaderProps {
  reel: string;       // e.g. "REEL 01"
  kicker: string;     // e.g. "A KENNESAW STATE PRODUCTION"
  title: string;      // e.g. "ANSUL PATEL"
  description?: string;
  className?: string;
}

export function SectionHeader({ reel, kicker, title, description, className = '' }: SectionHeaderProps) {
  return (
    <div className={`mb-12 md:mb-16 ${className}`}>
      <div className="flex items-center gap-3 mb-3">
        <span className="inline-block px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-[var(--fog)]/30 text-[var(--fog)] rounded-sm">
          {reel}
        </span>
        <span className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-[var(--projector)]">
          {kicker}
        </span>
      </div>
      <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] text-[var(--screen)]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base md:text-lg text-[var(--fog)] max-w-[65ch] leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
```

---

## 4. Hand-Drawn Annotation Layer (R2) Architectural Design

The hand-drawn annotation layer simulates a director making ink notes on a shooting script.

### 4.1 `rough-notation` Client-Side Integration

`rough-notation` renders dynamic SVG annotations over HTML text elements. Since it requires access to real DOM nodes, it must run client-side (`'use client'`) inside a custom React wrapper.

```tsx
// components/annotations/RoughNotationWrapper.tsx
'use client';

import { useEffect, useRef } from 'react';
import { annotate } from 'rough-notation';
import { useInView } from 'framer-motion';

interface RoughNotationProps {
  children: React.ReactNode;
  type?: 'underline' | 'box' | 'circle' | 'highlight' | 'bracket';
  color?: string; // default to --projector #E0A83E or --velvet #7A2E2E
  strokeWidth?: number;
  iterations?: number;
  padding?: number;
  animationDuration?: number;
}

export function RoughNotationWrapper({
  children,
  type = 'underline',
  color = '#E0A83E',
  strokeWidth = 2,
  iterations = 2,
  padding = 4,
  animationDuration = 800,
}: RoughNotationProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-15% 0px' });

  useEffect(() => {
    if (!ref.current || !isInView) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const annotation = annotate(ref.current, {
      type,
      color,
      strokeWidth,
      iterations,
      padding,
      animationDuration: prefersReducedMotion ? 0 : animationDuration,
    });

    annotation.show();

    return () => {
      annotation.remove();
    };
  }, [isInView, type, color, strokeWidth, iterations, padding, animationDuration]);

  return (
    <span ref={ref} className="inline-block relative">
      {children}
    </span>
  );
}
```

### 4.2 Handwritten Margin Notes (`<MarginNote>`)

Margin notes represent director observations ("start here", "act three is the fun part", "argue with me about these").

#### Specs:
- Font: `Caveat` (`font-handwriting`)
- Rotation: Deterministic 2 to 4 degrees (`rotate-[-3deg]` or `rotate-[2.5deg]`)
- Colors: `--projector` (#E0A83E) on dark, `--ink` (#141210) on cream section.
- Position: Absolute on desktop (floated into page margins), inline-block callout on mobile to prevent overflow (`max-w-full`).

```tsx
// components/annotations/MarginNote.tsx
interface MarginNoteProps {
  children: React.ReactNode;
  rotation?: number; // e.g. -3, -2, 2, 3
  colorClassName?: string; // e.g. "text-[var(--projector)]"
  className?: string;
  doodle?: 'arrow-down' | 'arrow-left' | 'asterisk';
}

export function MarginNote({
  children,
  rotation = -2.5,
  colorClassName = 'text-[var(--projector)]',
  className = '',
}: MarginNoteProps) {
  return (
    <aside
      aria-label="Director margin note"
      className={`font-handwriting text-lg md:text-xl leading-tight select-none ${colorClassName} ${className}`}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {children}
    </aside>
  );
}
```

### 4.3 Custom Irregular SVG Doodles

Geometric shapes (perfect circles or straight lines) break the film-script aesthetic. Doodles must use genuinely irregular vector paths with variable curvature, rounded caps (`strokeLinecap="round"`), and rounded joins (`strokeLinejoin="round"`).

#### Doodle Components Library:
1. **`<DoodleArrow>`**: Hand-drawn curved arrow pointing to CTAs or key notes.
2. **`<DoodleAsterisk>`**: Sketched multi-stroke asterisk emphasizing loglines.
3. **`<DoodleCircle>`**: Imperfect hand-drawn ellipse around focus text (e.g. Hero "heart").

```tsx
// components/annotations/doodles/DoodleCircle.tsx
'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface DoodleCircleProps {
  color?: string;
  className?: string;
}

export function DoodleCircle({ color = '#7A2E2E', className = '' }: DoodleCircleProps) {
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 120 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <motion.path
        d="M 10,32 C 8,12 35,6 75,8 C 110,10 115,25 112,40 C 108,55 60,56 20,52 C 5,50 6,34 25,28 C 45,22 95,20 105,30"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={isInView ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}
```

```tsx
// components/annotations/doodles/DoodleArrow.tsx
'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface DoodleArrowProps {
  color?: string;
  className?: string;
}

export function DoodleArrow({ color = '#E0A83E', className = '' }: DoodleArrowProps) {
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 80 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-16 h-8 pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Curved main stem */}
      <motion.path
        d="M 6,30 C 25,36 50,28 72,12"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
      {/* Arrowhead flap 1 */}
      <motion.path
        d="M 55,10 L 72,12 L 66,24"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      />
    </motion.svg>
  );
}
```

### 4.4 Personal Section Scrapbook Card Treatment

The Personal ("Off Screen") section flips the color scheme to warm cream (`--screen` background, `--ink` text) to create a tactile scrapbook contrast.

#### Scrapbook Specifications:
1. **Deterministic Rotation**: Fixed per card index to avoid hydration mismatch (e.g. `index % 3 === 0 ? '-1.8deg' : index % 3 === 1 ? '2.2deg' : '-2.5deg'`).
2. **Tape Pseudo-Elements**: Rendered using CSS `::before` or React sub-elements. Translucent masking tape strips placed at top-left or top-right corners.
3. **Wavy SVG Frame Borders**: SVG clip-path or irregular stroke border frame simulating hand-cut card edges.

```tsx
// components/personal/ScrapbookCard.tsx
interface ScrapbookCardProps {
  children: React.ReactNode;
  index: number;
  title: string;
  className?: string;
}

const ROTATIONS = ['rotate-[-1.5deg]', 'rotate-[2deg]', 'rotate-[-2.2deg]', 'rotate-[1.8deg]'];

export function ScrapbookCard({ children, index, title, className = '' }: ScrapbookCardProps) {
  const rotationClass = ROTATIONS[index % ROTATIONS.length];

  return (
    <div
      className={`relative bg-[#EFE8DA] border border-[#DCD3C1] text-[var(--ink)] p-6 rounded-sm shadow-md transition-transform duration-300 hover:scale-[1.02] hover:z-10 ${rotationClass} ${className}`}
    >
      {/* Tape Strip Pseudo-element */}
      <div
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#F5EFE4]/80 border-t border-b border-black/10 shadow-xs backdrop-blur-[1px] rotate-[-2deg] pointer-events-none"
        aria-hidden="true"
      />

      <h3 className="font-serif text-xl font-bold mb-2 text-[var(--ink)]">{title}</h3>
      <div className="text-[var(--ink)]/80 text-sm leading-relaxed">{children}</div>
    </div>
  );
}
```

### 4.5 Hand-Drawn Element Budget Map (Max 2-3 per section)

| Section | Element 1 | Element 2 | Element 3 | Total |
|---|---|---|---|---|
| **1. Hero** | Velvet `<DoodleCircle>` around "heart" | `<DoodleArrow>` + "start here" `<MarginNote>` pointing to CTA | `rough-notation` underline on "reels" | **3** |
| **2. Projects** | `rough-notation` box on "FILMOGRAPHY" | `<MarginNote>` ("argue with me about these") | None | **2** |
| **3. Experience** | `rough-notation` underline on "ACT III" | `<MarginNote>` ("the 7 year plan, roughly") | None | **2** |
| **4. Personal** | Scrapbook tape & rotation cards | `<MarginNote>` ("now showing") | `rough-notation` highlight on "Motifs" | **3** |
| **5. Minigame** | `rough-notation` circle on "INTERMISSION" | `<MarginNote>` ("director's cut") | None | **2** |
| **6. Footer** | `<MarginNote>` ("shot on location") | None | None | **1** |

---

## 5. Film Elements: Sprocket Edge Dividers & Film-Grain Overlay

### 5.1 Film-Strip Sprocket-Edge CSS Dividers (`<FilmStripDivider>`)

Between major sections, a filmstrip sprocket edge divider establishes the reel transition metaphor.

#### Technical Implementation:
- Uses an inline SVG repeating pattern or pure CSS masks.
- Sprocket holes: 10px x 6px rectangles with `rx="1"` spaced 20px apart along top and bottom edges of a dark `#141210` bar with `--fog` perforation borders.

```tsx
// components/ui/FilmStripDivider.tsx
export function FilmStripDivider() {
  return (
    <div className="w-full py-6 flex items-center justify-center overflow-hidden select-none" aria-hidden="true">
      <div className="w-full max-w-7xl h-8 bg-[var(--ink)] border-y border-[var(--fog)]/20 relative flex items-center justify-between px-4">
        {/* Repeating Sprocket Pattern SVG */}
        <div
          className="w-full h-full opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='24' height='32' viewBox='0 0 24 32' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='4' y='3' width='8' height='5' rx='1' fill='%8A857C'/%3E%3Crect x='4' y='24' width='8' height='5' rx='1' fill='%8A857C'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'center',
          }}
        />
      </div>
    </div>
  );
}
```

### 5.2 Film-Grain CSS Overlay (`<FilmGrainOverlay>`)

To evoke 35mm film / VHS archive warmth without compromising Lighthouse performance:
- Layer fixed at `inset-0 pointer-events-none z-50`.
- Opacity set to **3.5%** (`opacity-35` in scale or `opacity: 0.035`), strictly staying below the 5% maximum limit.
- Rendered via inline SVG `<feTurbulence>` filter data-uri to avoid external network requests.

```tsx
// components/ui/FilmGrainOverlay.tsx
export function FilmGrainOverlay() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-50 opacity-[0.035] mix-blend-overlay"
      aria-hidden="true"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      }}
    />
  );
}
```

---

## 6. Accessibility & Motion Guidelines

### 6.1 `prefers-reduced-motion` Enforcement
- All Framer Motion SVG path animations (`DoodleArrow`, `DoodleCircle`, `DoodleAsterisk`) must check for reduced motion.
- When `prefers-reduced-motion: reduce` is active:
  - SVG doodle paths render instantly with `pathLength: 1`.
  - `rough-notation` sets `animationDuration: 0`.
  - No CSS keyframe flickers or transform animations occur.

### 6.2 Focus Ring Architecture
All interactive elements (buttons, nav links, cards, external links) must feature a clear, high-contrast amber focus indicator:

```css
/* app/globals.css */
@layer utilities {
  .focus-ring {
    @apply focus-visible:outline-2 focus-visible:outline-[var(--projector)] focus-visible:outline-offset-2 focus-visible:ring-0;
  }
}
```

---

## 7. Verification Protocol & Checklist

When implementation begins, verification must confirm:

1. **Color Check**: Inspect computed styles for any gradient background or unapproved hex code.
2. **Typography Check**: Ensure `Caveat` font family is restricted to elements with `font-handwriting` / `<MarginNote>` and not present in body or headlines.
3. **Em Dash Audit**: Command `grep -r "—" src/` must return 0 results.
4. **Annotation Budget Audit**: Inspect each of the 6 sections to verify no section contains > 3 annotations/doodles.
5. **Grain Opacity Audit**: Verify `.film-grain` CSS rule specifies opacity <= 0.05.
6. **Accessibility Audit**: TAB key navigation around entire page shows amber focus outlines on all interactive controls.

---

*End of Technical Analysis.*
