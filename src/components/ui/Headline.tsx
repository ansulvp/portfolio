import { cn } from "@/lib/utils";

interface HeadlineProps {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
}

export default function Headline({
  children,
  className,
  as: Tag = "h2",
  id,
}: HeadlineProps) {
  return (
    <Tag
      id={id}
      className={cn(
        "font-serif font-semibold leading-[0.95] tracking-[-0.02em]",
        "text-[clamp(1.9rem,10cqw,4rem)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
