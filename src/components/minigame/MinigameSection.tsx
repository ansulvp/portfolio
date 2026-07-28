import SectionShell from "@/components/layout/SectionShell";
import MarginNote from "@/components/ui/MarginNote";
import PosterPuzzle from "./PosterPuzzle";

export default function MinigameSection() {
  return (
    <SectionShell
      id="minigame"
      reel="REEL 05"
      kicker="INTERMISSION"
      headline="REASSEMBLE THE POSTER"
      fill
      headerExtra={
        // One row rather than three stacked blocks. On a fixed height leaf the
        // header is competing with the board for the same pixels, and the board
        // is the thing people came for.
        <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <p className="max-w-[52ch] font-sans text-sm leading-snug text-fog">
            The one-sheet for a film that does not exist got cut into tiles. Drag them until it
            stops arguing with itself.
          </p>
          <MarginNote rotate={-2}>the intermission has a leaderboard of one</MarginNote>
        </div>
      }
    >
      <PosterPuzzle />
    </SectionShell>
  );
}
