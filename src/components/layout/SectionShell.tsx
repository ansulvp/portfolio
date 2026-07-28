import React from "react";
import { Kicker } from "@/components/ui/Kicker";
import { Headline } from "@/components/ui/Headline";
import { cn } from "@/lib/utils";

interface SectionShellProps {
  id: string;
  reelNumber: string;
  kicker: string;
  headline: string;
  children: React.ReactNode;
  className?: string;
  invertColors?: boolean;
}

export default function SectionShell({
  id,
  reelNumber,
  kicker,
  headline,
  children,
  className,
  invertColors = false,
}: SectionShellProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative px-6 py-24 md:py-32",
        invertColors ? "bg-screen text-ink" : "bg-ink text-screen",
        className
      )}
    >
      <div className="max-w-6xl mx-auto relative">
        <span
          className={cn(
            "absolute top-0 right-0 text-[0.65rem] uppercase tracking-[0.3em] font-sans",
            invertColors ? "text-fog" : "text-fog"
          )}
        >
          REEL {reelNumber}
        </span>

        <div className="mb-12">
          <Kicker>{kicker}</Kicker>
          <Headline as="h2" className={cn("mt-2", invertColors ? "text-ink" : undefined)}>
            {headline}
          </Headline>
        </div>

        {children}
      </div>

      <div className="sprocket-divider mt-24" />
    </section>
  );
}