"use client";

import { ReactNode, useEffect, useRef, useState } from 'react';
import { annotate } from 'rough-notation';
import type { RoughAnnotation } from 'rough-notation/lib/model';

interface AnnotationProps {
  type: 'circle' | 'underline' | 'highlight';
  color?: string;
  children: ReactNode;
}

export function Annotation({ type, color = '#7A2E2E', children }: AnnotationProps) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const annotationRef = useRef<RoughAnnotation | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);

    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    if (!nodeRef.current || prefersReducedMotion) return;

    const annotation = annotate(nodeRef.current, {
      type,
      color,
      strokeWidth: 2,
      iterations: 2,
      animationDuration: 800,
    });
    annotationRef.current = annotation;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          annotation.show();
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(nodeRef.current);

    return () => {
      observer.disconnect();
      annotation.remove();
    };
  }, [type, color, prefersReducedMotion]);

  return (
    <span ref={nodeRef} className="relative inline-block">
      {children}
    </span>
  );
}
