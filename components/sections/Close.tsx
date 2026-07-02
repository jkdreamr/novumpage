"use client";

import { close } from "@/content/site";
import { SplitReveal } from "@/components/ui/Motion";
import { useSmoothScroll } from "@/lib/SmoothScroll";
import styles from "./Close.module.css";

export default function Close() {
  const { scrollTo } = useSmoothScroll();
  return (
    <footer className={styles.footer}>
      <p className={styles.line}>
        <SplitReveal text={close.line} by="word" stagger={0.04} duration={1} />
      </p>
      <div className={styles.meta}>
        <button
          type="button"
          className={styles.copy}
          onClick={() => scrollTo(0)}
          aria-label="Back to top"
        >
          {close.copyright}
        </button>
      </div>
    </footer>
  );
}
