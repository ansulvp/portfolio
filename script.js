const fs = require('fs');
const path = require('path');
const dirs = ['hero', 'projects', 'experience', 'personal', 'minigame', '../data', '../layout', '../lib'];
dirs.forEach(d => fs.mkdirSync(path.join('src/components', d), {recursive: true}));

fs.writeFileSync('src/data/projects.ts', 'export type Project = { id: string; title: string; logline: string; year: string; tags: string[]; description: string; process: string; tools: string[]; link?: string; }; export const projects: Project[] = [];');
fs.writeFileSync('src/data/experience.ts', 'export type Act = { id: string; role: string; period: string; bullets: string[]; takeaway: string; }; export const acts: Act[] = [];');
fs.writeFileSync('src/data/personal.ts', 'export type FilmEntry = { title: string; director: string; year: string; hotTake: string; rating: number; }; export type InterestCard = { id: string; title: string; image: string; rotationDeg: number; }; export const filmLog: FilmEntry[] = []; export const interestCards: InterestCard[] = []; export const directorsStatement = \"I like films.\";');
fs.writeFileSync('src/data/puzzle.ts', 'export type PuzzleTile = { id: string; index: number; }; export const generateShuffledTiles = () => [];');
fs.writeFileSync('src/lib/motion.ts', 'export const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } }; export const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }; export const viewportOnce = { once: true, margin: \"-100px\" };');
fs.writeFileSync('src/components/layout/SectionShell.tsx', 'export default function SectionShell({ children }: {children: React.ReactNode}) { return <section>{children}</section>; }');

fs.writeFileSync('src/components/hero/Hero.tsx', '\"use client\";\nimport React from \"react\";\nexport default function Hero() { return <div id=\"hero\">Hero</div>; }');
fs.writeFileSync('src/components/projects/ProjectsSection.tsx', 'import React from \"react\";\nexport default function ProjectsSection() { return <div id=\"projects\">Projects</div>; }');
fs.writeFileSync('src/components/projects/ProjectCard.tsx', '\"use client\";\nimport React from \"react\";\nexport default function ProjectCard() { return <div>Card</div>; }');
fs.writeFileSync('src/components/projects/ProjectModal.tsx', '\"use client\";\nimport React from \"react\";\nexport default function ProjectModal() { return <div>Modal</div>; }');
fs.writeFileSync('src/components/experience/ExperienceSection.tsx', 'import React from \"react\";\nexport default function ExperienceSection() { return <div id=\"experience\">Exp</div>; }');
fs.writeFileSync('src/components/experience/ActsTimeline.tsx', '\"use client\";\nimport React from \"react\";\nexport default function ActsTimeline() { return <div>Timeline</div>; }');
fs.writeFileSync('src/components/experience/ActPanel.tsx', '\"use client\";\nimport React from \"react\";\nexport default function ActPanel() { return <div>Act</div>; }');
fs.writeFileSync('src/components/personal/PersonalSection.tsx', 'import React from \"react\";\nexport default function PersonalSection() { return <div id=\"personal\">Personal</div>; }');
fs.writeFileSync('src/components/personal/FilmLog.tsx', 'import React from \"react\";\nexport default function FilmLog() { return <div>FilmLog</div>; }');
fs.writeFileSync('src/components/personal/InterestCard.tsx', 'import React from \"react\";\nexport default function InterestCard() { return <div>Interest</div>; }');
fs.writeFileSync('src/components/personal/DirectorsStatement.tsx', 'import React from \"react\";\nexport default function DirectorsStatement() { return <div>Dir</div>; }');
fs.writeFileSync('src/components/minigame/MinigameSection.tsx', 'import React from \"react\";\nexport default function MinigameSection() { return <div id=\"minigame\">Minigame</div>; }');
fs.writeFileSync('src/components/minigame/PosterPuzzle.tsx', '\"use client\";\nimport React from \"react\";\nexport default function PosterPuzzle() { return <div>Puzzle</div>; }');
fs.writeFileSync('src/components/minigame/PuzzleTile.tsx', '\"use client\";\nimport React from \"react\";\nexport default function PuzzleTile() { return <div>Tile</div>; }');
fs.writeFileSync('src/components/minigame/PosterImage.tsx', 'import React from \"react\";\nexport default function PosterImage() { return <div>Poster</div>; }');
fs.writeFileSync('src/components/minigame/WinOverlay.tsx', '\"use client\";\nimport React from \"react\";\nexport default function WinOverlay() { return <div>Win</div>; }');
