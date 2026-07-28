# Ansul Patel: Cinematic Portfolio

A portfolio built like a film, and bound like the script for one. The sections are numbered as reels, the work history is told in three acts, the back cover is an end credits card, and there is a poster puzzle in the intermission. Everything on the page is text and hand drawn SVG. There are no photos to source, no database, and no logins.

The site does not scroll. You turn pages through it: click the edge of the page, use the arrow keys, roll the wheel, swipe on a phone, or use the tabs down the right hand side.

This README is written for you, not for an engineer. If you can edit a text file and press save, you can run this whole site.

---

## Table of contents

0. [How the flipbook is put together](#0-how-the-flipbook-is-put-together)
1. [Running the site on your computer](#1-running-the-site-on-your-computer)
2. [How to edit content](#2-how-to-edit-content) (the section you will use most)
3. [Everything still marked TODO](#3-everything-still-marked-todo)
4. [Replacing the resume](#4-replacing-the-resume)
5. [Deploying to Vercel](#5-deploying-to-vercel)
6. [House rules](#6-house-rules)
7. [Where each file lives](#7-where-each-file-lives)

---

## 0. How the flipbook is put together

The site is one long document cut into eleven pages, called leaves. Every leaf
is always loaded, so the puzzle clock keeps running while you read the credits,
and Google still sees all of the writing even though only one page is on screen.

The running order lives in one file, `src/components/book/bookModel.ts`:

| Page | What is on it |
|---|---|
| 1 | Cover, the title sequence |
| 2 | Contents |
| 3 | Filmography, first two posters |
| 4 | Filmography, the other two |
| 5 | The Acts |
| 6 | Off Screen, first three films |
| 7 | Off Screen, the rest of the films |
| 8 | Recurring Motifs, the scrapbook cards |
| 9 | Director's Statement |
| 10 | Intermission, the puzzle |
| 11 | End Credits |

**The one rule that matters when you add content.** A page never scrolls. If
something does not fit, the answer is to split it across two pages, not to add
a scrollbar. So if you add a fifth and sixth project, add a third filmography
leaf rather than cramming four posters onto one page. Same for the film log: it
is three films on page 6 and two on page 7 because five would not fit on a
phone.

To add a leaf you edit two files:

1. `src/components/book/bookModel.ts`, add a row to `BOOK_PAGES` in the right
   position. The `id` is also the web address for that page, so page 3 is
   reachable at `yoursite.com/#projects`.
2. `src/app/page.tsx`, add the matching page content in the same position in
   the list.

The page numbers, the contents page, the tabs, and the deep links all read from
that one list, so they update themselves.

If you add a page and something spills off the bottom, you will see it straight
away: run `npx playwright test` and the test named "no leaf overflows its own
page" will tell you which page is too full and by how many pixels.

---

## 1. Running the site on your computer

You need Node.js version 18.18 or newer. Version 20 or 22 is the safe pick. Check what you have by opening a terminal and typing:

```bash
node -v
```

If that prints something older than 18.18, or an error, download the current LTS build from nodejs.org and install it.

Then, from inside the project folder, run these three commands.

```bash
npm install      # one time only, downloads the pieces the site is built from
npm run dev      # starts the site at http://localhost:3000
```

Leave `npm run dev` running while you edit. Save a file and the browser updates by itself. Press `Ctrl + C` in the terminal to stop it.

Before you push anything live, run a production check:

```bash
npm run build
```

If that finishes without red text, the site is safe to deploy. If it prints an error, the error names the file and line number. Nine times out of ten it is a missing comma or a missing quote mark in one of the data files.

---

## 2. How to edit content

Almost everything you will want to change lives in three files inside `src/data/`. These are plain lists. You copy an existing entry, change the words, and save. The page rebuilds itself around whatever is in the list, so adding a fifth project or a sixth film needs no other changes.

Two rules that apply to all three files:

- Text goes inside double quotes: `title: "Whiplash",`
- If your text contains a double quote or an apostrophe, write the apostrophe normally (`"Ansul's notes"`) but escape an inner double quote with a backslash (`"she said \"cut\""`).

### 2.1 `src/data/projects.ts` (Reel 02, The Filmography)

Each project becomes one card in the grid. Clicking a card opens a detail panel over the page.

| Field | What it controls |
| --- | --- |
| `id` | Internal name, never shown. Lowercase, words joined by hyphens. It only has to be different from the other ids. |
| `title` | Big serif title on the card and at the top of the detail panel. |
| `logline` | The one sentence under the title on the card. Keep it to one sentence. This is the hook. |
| `year` | Small year printed on the card. It is text, so `"2025"` or `"2024 to 2025"` both work. |
| `tags` | The category chips. Only four values are allowed: `"FILM"`, `"FINANCE"`, `"WRITING"`, `"SYSTEMS"`. Use one or two. Anything else will fail the build. |
| `description` | The full paragraph inside the detail panel. Two or three sentences. |
| `processNotes` | The paragraph filed under "Behind the scenes" in the detail panel. This is where the actual work goes: what you counted, what you built, what you got wrong first. |
| `tools` | A list of short strings. They print as a row of small labels in the panel. |
| `link` | Optional. If you include it, an external link button appears in the panel. If you leave it out entirely, no button appears and nothing breaks. |

**Adding a new project.** Open the file, and paste a new block before the closing `];` at the bottom. Mind the comma after the closing brace of the previous entry.

```ts
  {
    id: "cannes-market-notes",
    title: "Cannes Market Notes",
    logline: "Ten days of acquisition prices, and what they say about what actually sells.",
    year: "2026",
    tags: ["FILM", "FINANCE"],
    description: "A running ledger of reported sales figures out of the Marche du Film, sorted by budget band and territory, to see which genres clear their negative cost before a domestic release.",
    processNotes: "Pulled reported deals from trade coverage, normalized them against production budgets, and flagged the three titles where the gap between ask and close was widest.",
    tools: ["Excel", "Notion"],
    link: "https://example.com/your-writeup",
  },
```

To remove a project, delete its whole block from the opening `{` to the `},`.

### 2.2 `src/data/experience.ts` (Reel 03, The Acts)

Three acts, shown as a timeline that runs across the page on a laptop and down the page on a phone. Each act opens when clicked.

| Field | What it controls |
| --- | --- |
| `actNumber` | The act label. Only `"ACT I"`, `"ACT II"`, or `"ACT III"` are allowed. |
| `actTitle` | The name of the act, for example `"The Rising Action"`. Shown next to the act number. |
| `role` | Your title or position for that stretch of time. |
| `period` | The dates, as text. For example `"2023 - Present"`. |
| `bullets` | A list of sentences. Each one becomes a bullet inside the opened panel. Three is a good number. Lead with the verb. |
| `takeaway` | The closing line of the panel, printed as "what this act set up". One sentence, no hedging. |

The timeline is written for three acts. If you ever want a fourth, add the block the same way, but the `actNumber` type will need `"ACT IV"` added to the list at the top of the file first.

### 2.3 `src/data/personal.ts` (Reel 04, Off Screen)

This file holds three separate things.

**`filmLog`**, the "Now Showing" list. Five entries by default.

| Field | What it controls |
| --- | --- |
| `title` | Film title. |
| `year` | Release year. This one is a plain number, so no quotes: `year: 2014,` |
| `director` | Director name. |
| `rating` | Out of 5, drawn as film reels instead of stars. Halves are supported, so `5`, `4.5`, `4`, `3.5` and so on all render correctly. A `4.5` prints four filled reels and one half filled reel. Do not go above `5`. |
| `hotTake` | Your one or two sentence opinion. This is the whole point of the section. Be specific and be willing to defend it. |

Adding a film looks like this, pasted before the closing `];` of `filmLog`:

```ts
  {
    title: "Past Lives",
    year: 2023,
    director: "Celine Song",
    rating: 4.5,
    hotTake: "Almost nothing happens and it still lands harder than most third acts. The restraint is the technique."
  },
```

**`interestCards`**, the four taped up scrapbook cards.

| Field | What it controls |
| --- | --- |
| `id` | Internal name, never shown. Must be unique. |
| `title` | The card heading. |
| `description` | One or two sentences on the card. |
| `rotationDeg` | How far the card tilts, in degrees. Stay between about `-3` and `3`. Larger numbers look like a mistake rather than a choice. Negative tilts left, positive tilts right. |

The tape strip on each card alternates corners automatically, so keep the number of cards even (two or four) if you want the pattern to stay balanced.

**`directorsStatement`**, the closing block of the cream section. It has two parts:

- `quote`: the short line set in large type at the top.
- `body`: the paragraph underneath, written in first person.

### 2.4 Copy that lives outside the data files

A few strings are baked into components because they only appear once:

- Hero headline, subtitle, and the positioning paragraph: `src/components/hero/Hero.tsx`
- Nav link labels: `src/components/layout/Nav.tsx`
- Footer credits and sign off: `src/components/layout/Footer.tsx`
- Section kickers and headlines, for example "SELECTED WORKS": each section file inside `src/components/`

Change the words, keep the surrounding quotes and punctuation, save.

---

## 3. Everything still marked TODO

Search the project for `TODO: Ansul` in your editor and you will land on every one of these. Each is a placeholder that needs your real information before the site goes public.

| Where | What to replace |
| --- | --- |
| `src/data/projects.ts` | All four placeholder projects. Also four commented `link` lines, one per project, if you have something to link to. |
| `src/data/experience.ts` | The placeholder work history. Real dates, real titles, real organizations. Nothing in there is a credential you have claimed yet. |
| `src/data/personal.ts` | The film log, the four interest cards, and the director's statement. |
| `src/components/hero/Hero.tsx` | `CONTACT_EMAIL`, currently `mailto:ansul.patel@example.com`. |
| `src/components/layout/Nav.tsx` | `CONTACT_MAILTO`, the same placeholder address. |
| `src/components/layout/Footer.tsx` | `CONTACT_MAILTO` and `CONTACT_LABEL`, plus `LINKEDIN_URL`, currently a guessed profile path. |
| `public/resume.pdf` | The placeholder resume file. See the next section. |
| `src/app/layout.tsx` | `SITE_URL`, used for `metadataBase` and the social card data. |
| `src/app/sitemap.ts` | `SITE_URL`, and `LAST_MODIFIED` when you make a real content change. |
| `src/app/robots.ts` | `SITE_URL`. |

The email address appears in three files on purpose, so change all three or the nav will point somewhere different from the hero.

---

## 4. Replacing the resume

Save your resume as a PDF named exactly `resume.pdf` and drop it into the `public` folder, replacing the file already there. The name has to match exactly, all lowercase, because the "Full script (PDF)" button in Reel 03 and the "Resume (PDF)" link in the footer both point at `/resume.pdf`.

No other change is needed. Refresh the page and the new file is what downloads.

---

## 5. Deploying to Vercel

### First deploy

1. Push the project to GitHub. If it is not on GitHub yet, create an empty repository there and follow the two commands GitHub shows you on the new repository page.
2. Go to vercel.com and sign in with your GitHub account.
3. Click **Add New**, then **Project**, then **Import** next to this repository.
4. Vercel will detect the framework preset as **Next.js** by itself. Leave the build command, output directory, and install command exactly as Vercel fills them in.
5. There are no environment variables. Skip that section entirely.
6. Click **Deploy**. It takes a couple of minutes. You get a live URL ending in `.vercel.app`.

Every time you push to the `main` branch after this, Vercel rebuilds and republishes on its own. There is no second step.

### Adding a custom domain

1. Buy the domain wherever you like.
2. In Vercel, open the project, go to **Settings**, then **Domains**, and add the domain.
3. Vercel prints the DNS records to add at your registrar. Copy them across exactly. It usually goes live within the hour.

### After the domain is live, update two files

The site tells search engines and social apps what its address is, and right now that address is the placeholder `https://ansulpatel.vercel.app`.

1. `src/app/layout.tsx`: change `SITE_URL` to your real domain.
2. `src/app/sitemap.ts`: change `SITE_URL` to the same value.
3. `src/app/robots.ts`: change `SITE_URL` to the same value.

Write the address with `https://` and no trailing slash, like `https://ansulpatel.com`. Save, commit, push. Vercel redeploys and the social preview and sitemap now point at the right place.

### Web analytics

`@vercel/analytics` is already wired into the page. Open your project on Vercel, go to the **Analytics** tab, and switch it on. Visitor counts start appearing after the next deploy. Nothing is collected until you enable it there.

---

## 6. House rules

These are the rules the site was designed around. Break them and the page stops feeling like one thing.

- **No em dashes.** Anywhere. Not in copy, not in comments. Use a comma, a period, or a colon. This is checked automatically by the test suite.
- **No gradients.** Five flat colors and nothing in between: ink `#141210`, screen `#F5EFE4`, projector `#E0A83E`, velvet `#7A2E2E`, fog `#8A857C`. Depth comes from type size and spacing.
- **No emoji, no stock photos.** Every graphic on this site is drawn in code. If something needs an illustration, it gets a hand written SVG path.
- **Caveat, the handwriting font, is for margin notes only.** Never a heading, never a paragraph. It is the pencil in the margin, not the print on the page.
- **Two or three hand drawn marks per section, maximum.** The circle around "heart" in the hero, the arrow to the first button, the underline on "WORKS". More than that and it reads as decoration instead of annotation. The cap counts annotations, so the wobbly frame drawn on every scrapbook card in Reel 04 does not count against it: that frame belongs to the card component, the same as its tape strip, and repeats once per card.
- **Avoid marketing filler.** There is a short list of words the automated tests reject on sight. It lives in `tests/e2e/helpers.ts` under `BANNED_WORDS`, plus "journey" used as a career noun. Open that file before you write new copy. Those words are also the fastest way to sound like every other portfolio.
- **Voice check:** dry, concrete, specific. "argue with me about these" is right. "Check out my projects!" is not. No exclamation marks.
- **One `<h1>` per page.** That is "ANSUL PATEL" in the hero. Everything else is an `<h2>` or lower. This matters for screen readers and for search ranking.

---

## 7. Where each file lives

```
public/
  resume.pdf                  your resume, exact filename required
src/
  app/
    page.tsx                  the running order of the five reels
    layout.tsx                fonts, page title, social card data, site URL
    globals.css               colors, film grain, sprocket divider
    sitemap.ts                sitemap for search engines
    robots.ts                 crawler permissions
    not-found.tsx             the 404 page
  data/
    projects.ts               Reel 02 content
    experience.ts             Reel 03 content
    personal.ts               Reel 04 content
    puzzle.ts                 puzzle math, no copy to edit
  components/
    hero/                     Reel 01
    projects/                 Reel 02
    experience/               Reel 03
    personal/                 Reel 04
    minigame/                 Reel 05
    layout/                   nav bar, footer, shared section frame
    ui/                       small shared pieces: buttons, tags, margin notes
  lib/                        shared helper functions and animation settings
tests/e2e/                    the automated checks that run against the built site
```

Best puzzle scores are kept in the visitor's own browser under the key `ansul_puzzle_best_scores`. Nothing is sent anywhere and there is nothing to clear on your end.
