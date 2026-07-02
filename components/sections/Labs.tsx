"use client";

import { labs } from "@/content/site";
import { Reveal, RevealItem, SplitReveal } from "@/components/ui/Motion";
import styles from "./Labs.module.css";

export default function Labs() {
  return (
    <section id="labs" className={styles.section} aria-labelledby="labs-title">
      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.copy}>
        <h2 id="labs-title" className={styles.title}>
          <SplitReveal text={labs.title} by="word" stagger={0.06} />
        </h2>
        <Reveal delay={0.08}>
          <p className={styles.lede}>{labs.lede}</p>
        </Reveal>
        <Reveal delay={0.16}>
          <p className={styles.support}>{labs.support}</p>
        </Reveal>
      </div>

      <ul className={styles.modules} aria-label="Capabilities">
        {labs.modules.map((mod, i) => (
          <RevealItem key={mod} className={styles.module} delay={0.06 * i}>
            <span className={styles.moduleRule} aria-hidden="true" />
            <span className={styles.moduleWord}>{mod}</span>
          </RevealItem>
        ))}
      </ul>
    </section>
  );
}
