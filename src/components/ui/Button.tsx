"use client";

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function Button({ children, variant = 'primary', href, onClick, className }: ButtonProps) {
  const baseClasses = "inline-flex items-center justify-center px-6 py-3 font-sans font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-projector focus:ring-offset-2 focus:ring-offset-ink";
  
  const variantClasses = variant === 'primary' 
    ? "bg-projector text-ink hover:bg-projector/90" 
    : "border border-projector text-projector bg-transparent hover:bg-projector/10";

  const combinedClasses = cn(baseClasses, variantClasses, className);

  if (href) {
    return (
      <a href={href} className={combinedClasses} onClick={onClick}>
        {children}
      </a>
    );
  }

  return (
    <button className={combinedClasses} onClick={onClick}>
      {children}
    </button>
  );
}
