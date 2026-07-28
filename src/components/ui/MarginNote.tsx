import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface MarginNoteProps {
  children: ReactNode;
  className?: string;
  rotation?: number;
}

export function MarginNote({ children, className, rotation = 2 }: MarginNoteProps) {
  return (
    <span 
      className={cn("font-handwriting text-fog text-lg inline-block", className)}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {children}
    </span>
  );
}
