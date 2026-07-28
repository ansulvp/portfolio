import { cn } from '@/lib/utils';

interface TagProps {
  label: string;
  className?: string;
}

export function Tag({ label, className }: TagProps) {
  return (
    <span className={cn("inline-flex items-center justify-center px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider border border-fog text-fog rounded-sm", className)}>
      {label}
    </span>
  );
}
