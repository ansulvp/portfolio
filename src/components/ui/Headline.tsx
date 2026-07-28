import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface HeadlineProps {
  children: ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
}

export function Headline({ children, className, as: Component = 'h2' }: HeadlineProps) {
  return (
    <Component className={cn("font-serif text-[clamp(2.5rem,7vw,6rem)] leading-tight text-screen", className)}>
      {children}
    </Component>
  );
}
