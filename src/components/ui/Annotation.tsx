"use client";

import { useEffect, useRef, useState } from "react";
import { annotate } from "rough-notation";
import type { RoughAnnotation, RoughAnnotationType } from "rough-notation/lib/model";
import { usePageActive } from "@/components/book/PageActiveContext";
import { cn } from "@/lib/utils";

interface AnnotationProps {
  children: React.ReactNode;
  type?: RoughAnnotationType;
  color?: string;
  strokeWidth?: number;
  padding?: number;
  /** Milliseconds to wait after the mark is triggered. */
  delay?: number;
  className?: string;
  /** Exposes a stable hook for tests, e.g. "heart-circle". */
  annotationId?: string;
}

/**
 * rough-notation wrapper. Inside the book it draws when its leaf turns face up,
 * so the mark lands as the turn finishes rather than while the page is still
 * face down. Outside a book it falls back to a scroll trigger. Reduced motion
 * paints the mark instantly instead of animating the stroke.
 */
export default function Annotation({
  children,
  type = "circle",
  color = "var(--velvet)",
  strokeWidth = 2,
  padding = 6,
  delay = 400,
  className,
  annotationId,
}: AnnotationProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);
  const pageActive = usePageActive();

  useEffect(() => {
    const element = ref.current;
    if (!element || shown) return;
    // Inside a book and still face down: wait for the turn.
    if (pageActive === false) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // rough-notation cannot resolve CSS custom properties, so read the value first.
    const resolved = color.startsWith("var(")
      ? getComputedStyle(document.documentElement)
          .getPropertyValue(color.slice(4, -1).trim())
          .trim() || "#7A2E2E"
      : color;

    let annotation: RoughAnnotation | null = null;
    let timer: number | undefined;

    const draw = () => {
      timer = window.setTimeout(
        () => {
          annotation = annotate(element, {
            type,
            color: resolved,
            strokeWidth,
            padding,
            animationDuration: reduced ? 0 : 700,
            multiline: true,
          });
          annotation.show();
          setShown(true);
        },
        reduced ? 0 : delay,
      );
    };

    if (pageActive === true) {
      draw();
      return () => {
        if (timer) window.clearTimeout(timer);
        annotation?.remove();
      };
    }

    // No book above: keep the original scroll trigger.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          draw();
        }
      },
      { threshold: 0.6 },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (timer) window.clearTimeout(timer);
      annotation?.remove();
    };
  }, [color, delay, padding, pageActive, shown, strokeWidth, type]);

  return (
    <span
      ref={ref}
      data-annotation={annotationId}
      className={cn("relative inline-block", className)}
    >
      {children}
    </span>
  );
}
