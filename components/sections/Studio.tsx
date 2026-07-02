"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { studio } from "@/content/site";
import { Reveal, SplitReveal } from "@/components/ui/Motion";
import styles from "./Studio.module.css";

export default function Studio() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // The reel advances as the section is scrolled through — a quiet, motivated
  // "recompose" rather than a perpetual marquee.
  const reelX = useTransform(scrollYProgress, [0, 1], ["4%", "-58%"]);
  const reel = [...studio.reel, ...studio.reel, ...studio.reel];

  return (
    <section
      id="studio"
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="studio-title"
    >
      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.copy}>
        <h2 id="studio-title" className={styles.title}>
          <SplitReveal text={studio.title} by="word" stagger={0.06} />
        </h2>
        <div className={styles.meta}>
          <Reveal delay={0.08}>
            <p className={styles.lede}>{studio.lede}</p>
          </Reveal>
          <Reveal delay={0.16}>
            <p className={styles.support}>{studio.support}</p>
          </Reveal>
        </div>
      </div>

      <div
        className={styles.reelBand}
        role="img"
        aria-label="A studio reel of music, art, design, film and performance."
      >
        <motion.div className={styles.reel} style={{ x: reelX }} aria-hidden="true">
          {reel.map((word, i) => (
            <span key={i} className={styles.reelWord}>
              {word}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
