import type { Variants } from "framer-motion";

/** Standard entrance: rises 20px while fading in. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

/** Parent wrapper that releases its children 0.1s apart. */
export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

/** Title sequence reveal for individual words in the hero headline. */
export const wordReveal: Variants = {
  hidden: { opacity: 0, y: "0.4em" },
  visible: {
    opacity: 1,
    y: "0em",
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

/** Slower stagger tuned for the hero title sequence. */
export const heroStagger: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};

/** Shared viewport config: animate once, trigger slightly before full entry. */
export const viewportOnce = { once: true, margin: "-100px" } as const;
