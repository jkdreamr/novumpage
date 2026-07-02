"use client";

import { useEffect, useRef } from "react";
import { hyphen } from "@/content/site";
import { Reveal, SplitReveal } from "@/components/ui/Motion";
import { useIsTouch } from "@/lib/useMediaQuery";
import styles from "./Hyphen.module.css";

const SPOTS = [
  { label: hyphen.labels[0], top: "30%", left: "64%" },
  { label: hyphen.labels[1], top: "50%", left: "82%" },
  { label: hyphen.labels[2], top: "72%", left: "58%" },
  { label: hyphen.labels[3], top: "62%", left: "40%" },
];

export default function Hyphen() {
  const sectionRef = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLSpanElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const centers = useRef<{ x: number; y: number }[]>([]);
  const touch = useIsTouch();

  useEffect(() => {
    const measure = () => {
      const s = sectionRef.current;
      if (!s) return;
      const r = s.getBoundingClientRect();
      centers.current = labelRefs.current.map((el) => {
        if (!el) return { x: 0, y: 0 };
        const lr = el.getBoundingClientRect();
        return { x: lr.left + lr.width / 2 - r.left, y: lr.top + lr.height / 2 - r.top };
      });
    };
    measure();
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 400);
    return () => {
      window.removeEventListener("resize", measure);
      clearTimeout(t);
    };
  }, []);

  const onMove = (e: React.PointerEvent) => {
    if (touch) return;
    const s = sectionRef.current;
    if (!s) return;
    const r = s.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    if (spotRef.current) {
      spotRef.current.style.setProperty("--lx", `${px}px`);
      spotRef.current.style.setProperty("--ly", `${py}px`);
      spotRef.current.style.opacity = "1";
    }
    centers.current.forEach((c, i) => {
      const el = labelRefs.current[i];
      if (!el || document.activeElement === el.parentElement) return;
      const d = Math.hypot(px - c.x, py - c.y);
      el.style.opacity = String(Math.max(0.06, 1 - d / 240));
    });
  };

  const onLeave = () => {
    if (touch) return;
    if (spotRef.current) spotRef.current.style.opacity = "0";
    labelRefs.current.forEach((el) => {
      if (el && document.activeElement !== el.parentElement) el.style.opacity = "0.06";
    });
  };

  return (
    <section
      id="hyphen"
      ref={sectionRef}
      className={`${styles.section} ${touch ? styles.touch : ""}`}
      aria-labelledby="hyphen-title"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span ref={spotRef} className={styles.spot} aria-hidden="true" />
      <div className={styles.vignette} aria-hidden="true" />

      <div className={styles.copy}>
        <h2 id="hyphen-title" className={styles.title}>
          <SplitReveal text={hyphen.title} by="char" stagger={0.05} />
        </h2>
        <Reveal delay={0.08}>
          <p className={styles.lede}>{hyphen.lede}</p>
        </Reveal>
        <Reveal delay={0.16}>
          <p className={styles.support}>{hyphen.support}</p>
        </Reveal>
      </div>

      <ul className={styles.spots}>
        {SPOTS.map((s, i) => (
          <li key={s.label} className={styles.hotspot} style={{ top: s.top, left: s.left }}>
            <button type="button" className={styles.hotBtn} aria-label={`${s.label}, Hyphen programme`}>
              <span
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                className={styles.hotLabel}
                aria-hidden="true"
              >
                {s.label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
