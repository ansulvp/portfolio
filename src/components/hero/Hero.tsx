"use client";
import React from "react";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion";
import { Button } from "@/components/ui/Button";
import { Kicker } from "@/components/ui/Kicker";

export default function Hero() {
  const headline = "ANSUL PATEL".split(" ");
  
  return (
    <section id="hero" className="min-h-screen bg-ink flex flex-col items-center justify-center relative overflow-hidden">
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="max-w-4xl mx-auto px-6 text-center"
      >
        <motion.div variants={fadeUp}>
          <Kicker>A KENNESAW STATE PRODUCTION</Kicker>
        </motion.div>
        
        <h1 className="font-serif text-[clamp(2.5rem,7vw,6rem)] leading-tight text-screen mt-4 mb-2">
          {headline.map((word, i) => (
            <motion.span key={i} variants={fadeUp} className="inline-block mr-[2vw]">
              {word}
            </motion.span>
          ))}
        </h1>
        
        <motion.p variants={fadeUp} className="font-serif italic text-projector text-xl md:text-2xl mb-8">
          Finance by day. Film by heart.
        </motion.p>
        
        <motion.p variants={fadeUp} className="font-sans text-screen max-w-[65ch] mx-auto text-lg mb-12">
          I study balance sheets at Kennesaw State and story structure everywhere else. I&apos;m building toward a career where those two things stop being separate: production work that runs on real numbers, and stories told with real discipline. This site is the reel so far.
        </motion.p>
        
        <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center items-center">
          <Button href="#projects" variant="primary">View the work</Button>
          <Button href="mailto:ansul@example.com" variant="secondary">Get in touch</Button>
        </motion.div>
        
        <motion.div variants={fadeUp} className="mt-16 flex items-center justify-center gap-2 text-screen text-sm">
          <span className="w-2 h-2 rounded-full bg-projector animate-pulse"></span>
          Now showing: Sophomore year
        </motion.div>
      </motion.div>
    </section>
  );
}