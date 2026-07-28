"use client";

import { motion, useReducedMotion } from "framer-motion";
import Annotation from "@/components/ui/Annotation";
import Button from "@/components/ui/Button";
import Headline from "@/components/ui/Headline";
import Kicker from "@/components/ui/Kicker";
import MarginNote from "@/components/ui/MarginNote";
import { fadeUp, heroStagger, staggerContainer, wordReveal } from "@/lib/motion";

// TODO: Ansul: replace with real address
const CONTACT_EMAIL = "mailto:ansul.patel@example.com";

const TITLE_WORDS = ["ANSUL", "PATEL"] as const;

const POSITIONING =
  "I study balance sheets at Kennesaw State and story structure everywhere else. I'm building toward a career where those two things stop being separate: production work that runs on real numbers, and stories told with real discipline. This site is the reel so far.";

/**
 * REEL 01. The title sequence: reel marker, kicker, word by word headline reveal,
 * positioning copy, two CTAs, and a status badge. Two hand drawn elements only,
 * the velvet circle around "heart" and the sketched "start here" arrow.
 */
export default function Hero() {
  const reduced = useReducedMotion();

  return (
    <section
      id="hero"
      aria-labelledby="hero-headline"
      className="relative flex h-full flex-col justify-center overflow-hidden bg-ink px-5 pt-5 pb-6 text-screen @@2xl:px-8 @@2xl:pt-6 @@2xl:pb-7 @2xl:px-10"
    >
      <p className="absolute top-7 left-6 font-sans text-[0.7rem] font-bold tracking-[0.35em] text-fog uppercase @xl:top-9 @xl:left-10">
        REEL 01
      </p>

      <motion.div
        className="mx-auto w-full max-w-5xl"
        variants={reduced ? undefined : staggerContainer}
        initial={reduced ? false : "hidden"}
        animate={reduced ? false : "visible"}
      >
        <motion.div variants={reduced ? undefined : fadeUp}>
          <Kicker>A KENNESAW STATE PRODUCTION</Kicker>
        </motion.div>

        <Headline
          as="h1"
          id="hero-headline"
          className="mt-4 text-[clamp(1.9rem,11cqw,4.6rem)] leading-[1]"
        >
          <motion.span
            className="block"
            variants={reduced ? undefined : heroStagger}
          >
            {/*
              Each word gets its own overflow-hidden mask so the y offset reads as a
              title card sliding up. The words stay whole and separated by a real
              space, so the accessible name is still "ANSUL PATEL".
            */}
            <span className="inline-block overflow-hidden align-bottom">
              <motion.span
                className="inline-block"
                variants={reduced ? undefined : wordReveal}
              >
                {TITLE_WORDS[0]}
              </motion.span>
            </span>{" "}
            <span className="inline-block overflow-hidden align-bottom">
              <motion.span
                className="inline-block"
                variants={reduced ? undefined : wordReveal}
              >
                {TITLE_WORDS[1]}
              </motion.span>
            </span>
          </motion.span>
        </Headline>

        <motion.p
          className="mt-4 font-serif text-[clamp(1.05rem,5.2cqw,1.9rem)] leading-snug text-screen/90 italic @xl:mt-6"
          variants={reduced ? undefined : fadeUp}
        >
          Finance by day. Film by{" "}
          <Annotation
            type="circle"
            color="var(--velvet)"
            annotationId="heart-circle"
            strokeWidth={2}
            padding={7}
            delay={1000}
          >
            heart
          </Annotation>
          .
        </motion.p>

        <motion.p
          className="mt-5 max-w-[65ch] font-sans text-[0.9rem] leading-relaxed text-fog @xl:mt-8 @xl:text-lg"
          variants={reduced ? undefined : fadeUp}
        >
          {POSITIONING}
        </motion.p>

        <motion.div className="mt-6 @xl:mt-10" variants={reduced ? undefined : fadeUp}>
          <div className="relative inline-flex flex-wrap items-center gap-4">
            <Button href="#projects">View the work</Button>
            <Button href={CONTACT_EMAIL} variant="secondary">
              Get in touch
            </Button>

            {/*
              Hand drawn element 2 of 2. Absolutely positioned so it never touches
              the flow, faded out below md where the column runs out of room. It
              stays in the DOM at every width so its hook is always present.
            */}
            <span
              data-annotation="start-here-arrow"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-full ml-5 block h-[104px] w-[160px] -translate-y-[64%] opacity-0 select-none @2xl:opacity-100"
            >
              <svg
                viewBox="0 0 160 104"
                width="160"
                height="104"
                fill="none"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full"
              >
                <path
                  d="M150 31 C 146.5 49, 133 60.5, 114 67 C 94.5 73.5, 70 74.5, 48 70.5 C 35.5 68.5, 24.5 67.5, 16 66"
                  stroke="var(--projector)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M16 66 C 20.5 62.5, 25.5 59, 30 54.5"
                  stroke="var(--projector)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M16 66 C 21 69.5, 25 73, 29.5 78"
                  stroke="var(--projector)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <MarginNote
                rotate={-4}
                className="absolute top-0 right-1 text-base text-projector @xl:text-lg"
              >
                start here
              </MarginNote>
            </span>
          </div>
        </motion.div>

        <motion.p
          className="mt-6 inline-flex items-center gap-3 border border-fog/30 px-4 py-2 @xl:mt-10"
          variants={reduced ? undefined : fadeUp}
        >
          <span
            aria-hidden="true"
            className="projector-pulse block h-2.5 w-2.5 shrink-0 rounded-full bg-projector"
          />
          <span className="font-sans text-sm tracking-[0.12em] text-fog">
            Now showing: Sophomore year
          </span>
        </motion.p>
      </motion.div>

      {/*
        Hand drawn element 3 of 3, and the one the flipbook actually made
        necessary. The old scroll cue is gone because nothing scrolls now, so
        the cover has to teach the page turn instead: the note sits against the
        edge you grab, and the arrow runs out to it.
      */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-5 bottom-8 hidden items-center gap-1.5 select-none @md:flex @xl:right-7 @xl:bottom-12"
      >
        <MarginNote rotate={-7} className="text-base text-projector @xl:text-lg">
          flip me
        </MarginNote>
        <svg viewBox="0 0 76 26" width="76" height="26" fill="none" aria-hidden="true">
          <path
            d="M4 15.5C15 10 27.5 8.5 41 10.5C51 12 59.5 14.5 68 13.5"
            stroke="var(--projector)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M68 13.5C64.5 11 61.5 8 58.5 4.5"
            stroke="var(--projector)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M68 13.5C63.5 15.5 60 18.5 57 22"
            stroke="var(--projector)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </section>
  );
}
