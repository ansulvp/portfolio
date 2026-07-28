import { cn } from "@/lib/utils";

interface KickerProps {
  children: React.ReactNode;
  className?: string;
  /** Renders dark-on-cream for the Personal section tonal shift. */
  tone?: "dark" | "light";
}

export default function Kicker({ children, className, tone = "dark" }: KickerProps) {
  return (
    <p
      className={cn(
        "font-sans text-xs font-semibold uppercase tracking-[0.2em]",
        tone === "dark" ? "text-projector" : "text-velvet",
        className,
      )}
    >
      {children}
    </p>
  );
}
