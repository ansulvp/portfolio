import { POSTER_UNITS, type PosterSlice } from "@/data/puzzle";
import { cn } from "@/lib/utils";

/**
 * Flat palette values are inlined here on purpose. SVG presentation attributes
 * resolve custom properties inconsistently, and the poster must render
 * identically in every one of the sixteen tiles that slice it.
 */
const INK = "#141210";
const SCREEN = "#F5EFE4";
const PROJECTOR = "#E0A83E";
const VELVET = "#7A2E2E";

const SPROCKET_HOLES = Array.from({ length: 12 }, (_, index) => 10.5 + index * 24);

const CREDIT_LINES = [
  "DIRECTED BY ANSUL PATEL · WRITTEN BY ANSUL PATEL · PRODUCED BY ANSUL PATEL",
  "DIRECTOR OF PHOTOGRAPHY: A BORROWED CAMERA · EDITED BETWEEN CLASSES",
  "SHOT ON LOCATION IN KENNESAW GEORGIA · SCORE BY THE LIBRARY VENTS",
  "RUNTIME: FOUR YEARS AND COUNTING · NO STOCK FOOTAGE WAS USED",
];

interface PosterImageProps {
  className?: string;
  /**
   * Window of the poster to show, in poster units. Tiles pass their own slice
   * so the same artwork renders once per tile and lines up across the seams.
   */
  slice?: PosterSlice;
  /** Supply to expose the artwork as an image. Omit to mark it decorative. */
  label?: string;
}

/**
 * "ANSUL PATEL: THE MOTION PICTURE" one-sheet, drawn entirely in SVG at a 1:1
 * ratio so it survives being cut into a 3x3 or a 4x4 board.
 */
export default function PosterImage({ className, slice, label }: PosterImageProps) {
  const view = slice ?? { x: 0, y: 0, size: POSTER_UNITS };

  return (
    <svg
      viewBox={`${view.x} ${view.y} ${view.size} ${view.size}`}
      preserveAspectRatio="none"
      focusable="false"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("block h-full w-full", className)}
    >
      <rect x="0" y="0" width="300" height="300" fill={INK} />

      {/* Projector beam: two flat wedges, no gradient, just stacked opacity */}
      <polygon points="150,31 272,276 28,276" fill={PROJECTOR} fillOpacity="0.07" />
      <polygon points="150,31 206,276 94,276" fill={PROJECTOR} fillOpacity="0.05" />

      {/* Header band */}
      <rect x="0" y="0" width="300" height="30" fill={VELVET} />
      <rect x="24" y="30" width="252" height="1.2" fill={PROJECTOR} fillOpacity="0.55" />
      <text
        x="150"
        y="19.8"
        textAnchor="middle"
        textLength="168"
        lengthAdjust="spacingAndGlyphs"
        fontSize="7.2"
        fill={SCREEN}
        className="font-sans"
      >
        KENNESAW STATE PICTURES PRESENTS
      </text>

      {/* Reel */}
      <circle cx="150" cy="62" r="25" fill="none" stroke={PROJECTOR} strokeWidth="2.4" />
      <circle cx="150" cy="62" r="5.4" fill={PROJECTOR} />
      <circle cx="150" cy="47.5" r="4.4" fill={PROJECTOR} fillOpacity="0.55" />
      <circle cx="162.6" cy="69.3" r="4.4" fill={PROJECTOR} fillOpacity="0.55" />
      <circle cx="137.4" cy="69.3" r="4.4" fill={PROJECTOR} fillOpacity="0.55" />

      {/* Velvet ticks flanking the title block */}
      <rect x="32" y="118" width="6" height="90" fill={VELVET} />
      <rect x="262" y="118" width="6" height="90" fill={VELVET} />

      {/* Title */}
      <text
        x="150"
        y="140"
        textAnchor="middle"
        textLength="196"
        lengthAdjust="spacingAndGlyphs"
        fontSize="52"
        fontWeight="700"
        fill={PROJECTOR}
        className="font-serif"
      >
        ANSUL
      </text>
      <text
        x="150"
        y="190"
        textAnchor="middle"
        textLength="196"
        lengthAdjust="spacingAndGlyphs"
        fontSize="52"
        fontWeight="700"
        fill={PROJECTOR}
        className="font-serif"
      >
        PATEL
      </text>

      <rect x="72" y="206" width="156" height="1.6" fill={PROJECTOR} />

      <text
        x="150"
        y="232"
        textAnchor="middle"
        textLength="196"
        lengthAdjust="spacingAndGlyphs"
        fontSize="13"
        fill={SCREEN}
        className="font-serif"
      >
        THE MOTION PICTURE
      </text>

      {/* Billing block */}
      {CREDIT_LINES.map((line, index) => (
        <text
          key={line}
          x="150"
          y={250 + index * 8}
          textAnchor="middle"
          textLength="232"
          lengthAdjust="spacingAndGlyphs"
          fontSize="5.4"
          fill={SCREEN}
          fillOpacity="0.72"
          className="font-sans"
        >
          {line}
        </text>
      ))}

      {/* Rating slug */}
      <rect x="104" y="281" width="92" height="13" fill={VELVET} />
      <text
        x="150"
        y="290"
        textAnchor="middle"
        textLength="80"
        lengthAdjust="spacingAndGlyphs"
        fontSize="5.6"
        fill={SCREEN}
        className="font-sans"
      >
        RATED F FOR FINANCE MAJORS
      </text>

      {/* Film-strip rails, drawn last so they sit over everything else */}
      <rect x="0" y="0" width="24" height="300" fill={INK} />
      <rect x="276" y="0" width="24" height="300" fill={INK} />
      <rect x="0" y="0" width="24" height="300" fill={SCREEN} fillOpacity="0.07" />
      <rect x="276" y="0" width="24" height="300" fill={SCREEN} fillOpacity="0.07" />
      {SPROCKET_HOLES.map((y) => (
        <rect
          key={`left-${y}`}
          x="6.5"
          y={y}
          width="11"
          height="15"
          rx="3"
          fill={SCREEN}
          fillOpacity="0.8"
        />
      ))}
      {SPROCKET_HOLES.map((y) => (
        <rect
          key={`right-${y}`}
          x="282.5"
          y={y}
          width="11"
          height="15"
          rx="3"
          fill={SCREEN}
          fillOpacity="0.8"
        />
      ))}
      <rect x="24" y="0" width="1" height="300" fill={PROJECTOR} fillOpacity="0.35" />
      <rect x="275" y="0" width="1" height="300" fill={PROJECTOR} fillOpacity="0.35" />
    </svg>
  );
}
