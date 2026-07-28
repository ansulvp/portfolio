import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface KickerProps {
  children: ReactNode;
  className?: string;
}

export function Kicker({ children, className }: KickerProps) {
  return (
    <span className={cn("text-[0.75rem] uppercase tracking-[0.2em] text-projector font-bold", className)}>
      {children}
    </span>
  );
}
