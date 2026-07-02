"use client";

import { motion } from "framer-motion";
import { landing } from "@/content/site";
import { SplitReveal, Magnetic } from "@/components/ui/Motion";
import styles from "./Landing.module.css";

export default function Landing() {
  return (
    <section id="landing" className={styles.section} aria-labelledby="landing-title">
      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.row}>
        <h1 id="landing-title" className={styles.title}>
          <Magnetic strength={0.14}>
            <SplitReveal text={landing.title} by="char" stagger={0.07} duration={1.1} />
          </Magnetic>
        </h1>

        <motion.p
          className={styles.lede}
          initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          {landing.lede}
        </motion.p>
      </div>
    </section>
  );
}
