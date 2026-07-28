import { cn } from "@/lib/utils";

interface MarginNoteProps {
  children: React.ReactNode;
  className?: string;
  /** Rotation in degrees. Keep between 2 and 4 either direction. */
  rotate?: number;
  tone?: "dark" | "light";
}

/**
 * Handwritten aside in Caveat. Never used for body copy or headlines.
 * Decorative to screen readers by default since the copy is an aside, not content.
 */
export default function MarginNote({
  children,
  className,
  rotate = -3,
  tone = "dark",
}: MarginNoteProps) {
  return (
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${rotate}deg)` }}
      className={cn(
        "font-handwriting inline-block text-lg leading-tight @xl:text-xl",
        tone === "dark" ? "text-fog" : "text-velvet",
        className,
      )}
    >
      {children}
    </span>
  );
}
