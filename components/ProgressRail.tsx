"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { nav, type SectionId } from "@/content/site";
import styles from "./ProgressRail.module.css";

/**
 * A thin vertical chapter marker on the right edge — the "side rail". Shows a
 * scroll-progress fill and a numbered tick per chapter, active one emphasised.
 * Decorative (the primary <nav> already provides keyboard navigation), so it
 * is hidden from assistive tech and the tab order.
 */
export default function ProgressRail({ active }: { active: SectionId }) {
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });
  const last = nav.length - 1;

  return (
    <div className={styles.rail} aria-hidden="true">
      <div className={styles.track}>
        <motion.div className={styles.fill} style={{ scaleY: fill }} />
      </div>
      <ul className={styles.marks}>
        {nav.map((item, i) => (
          <li
            key={item.id}
            className={styles.mark}
            data-active={active === item.id ? "true" : undefined}
            style={{ top: `${(i / last) * 100}%` }}
          >
            <span className={styles.dash} />
            <span className={styles.num}>
              {String(i + 1).padStart(2, "0")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
