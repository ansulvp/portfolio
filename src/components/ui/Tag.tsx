import { cn } from "@/lib/utils";

interface TagProps {
  children: React.ReactNode;
  className?: string;
  tone?: "dark" | "light";
}

/** MPAA style rating chip used for project categories. */
export default function Tag({ children, className, tone = "dark" }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2 py-[0.15rem]",
        "font-sans text-[0.65rem] font-bold uppercase tracking-[0.15em]",
        tone === "dark"
          ? "border-projector/50 text-projector"
          : "border-ink/40 text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
