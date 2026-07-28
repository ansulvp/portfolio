"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import Tag from "@/components/ui/Tag";
import type { Project } from "@/data/projects";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const TITLE_ID = "project-modal-title";

/**
 * Press kit view for a single project. Locks background scrolling, traps Tab
 * inside the panel, closes on Escape or backdrop click, and hands focus back to
 * whatever opened it.
 */
export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const isOpen = project !== null;
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;

    const body = document.body;
    const root = document.documentElement;
    const previousBodyOverflow = body.style.overflow;
    const previousRootOverflow = root.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // globals.css clips the x axis on the root, which means the root, not the
    // body, is what the viewport takes its scrolling from. Lock both: the root
    // is what actually stops the page, the body keeps the documented contract.
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      const target = closeRef.current ?? panelRef.current;
      target?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      // Restore honestly: an empty captured value means there was no inline
      // declaration, so remove the property and let the stylesheet win again.
      if (previousRootOverflow) {
        root.style.overflow = previousRootOverflow;
      } else {
        root.style.removeProperty("overflow");
      }
      if (previousBodyOverflow) {
        body.style.overflow = previousBodyOverflow;
      } else {
        body.style.removeProperty("overflow");
      }
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const outside = !panel.contains(active);

      if (event.shiftKey && (outside || active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last || active === panel)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleLayerClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) onClose();
    },
    [onClose],
  );

  /*
   * Portalled to the body rather than rendered in place. The book container
   * sets perspective so a leaf can turn in 3D, and perspective makes that
   * container the containing block for every fixed positioned descendant,
   * exactly as a transform would. Left inside the book, this panel would be
   * clipped to the page and positioned against the wrong origin.
   */
  const layer = (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="project-modal-layer"
          role="presentation"
          onClick={handleLayerClick}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/90 p-4 backdrop-blur-sm sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.2, ease: "easeOut" }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={TITLE_ID}
            data-testid="project-modal"
            tabIndex={-1}
            className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-projector/40 bg-ink p-6 sm:p-10"
            initial={{ opacity: 0, y: reduced ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : 12 }}
            transition={{ duration: reduced ? 0 : 0.25, ease: "easeOut" }}
          >
            <div className="flex items-start justify-between gap-6">
              <p className="pt-2 font-sans text-[0.7rem] font-bold uppercase tracking-[0.35em] text-fog">
                {`Production file / ${project.year}`}
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                data-testid="close-modal"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-fog/40 text-fog transition-colors duration-200 hover:border-projector hover:text-projector"
              >
                <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <h3
              id={TITLE_ID}
              className="mt-5 font-serif text-3xl font-semibold leading-[1.02] tracking-[-0.02em] sm:text-4xl"
            >
              {project.title}
            </h3>

            <p className="mt-4 max-w-[60ch] font-serif text-lg italic leading-snug text-projector">
              {project.logline}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>

            <p className="mt-8 max-w-[65ch] font-sans text-base leading-relaxed text-screen/85">
              {project.description}
            </p>

            <div className="mt-8 border-t border-fog/25 pt-6">
              <h4 className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.25em] text-projector">
                Behind the scenes
              </h4>
              <p className="mt-3 max-w-[65ch] font-sans text-base leading-relaxed text-fog">
                {project.processNotes}
              </p>
            </div>

            <div className="mt-8 border-t border-fog/25 pt-6">
              <h4 className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.25em] text-projector">
                Shot with
              </h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <li
                    key={tool}
                    className="border border-fog/40 px-2.5 py-1 font-sans text-xs tracking-wide text-screen/80"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </div>

            {project.link ? (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-8 inline-flex min-h-[44px] items-center gap-2 border border-projector px-5 py-3 font-sans text-sm font-semibold uppercase tracking-[0.12em] text-projector transition-colors duration-200 hover:bg-projector hover:text-ink"
              >
                Open the file
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(layer, document.body);
}
