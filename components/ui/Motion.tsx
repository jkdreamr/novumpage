"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { Fragment, useRef, type ElementType, type ReactNode } from "react";
import { useIsTouch, useReducedMotion } from "@/lib/useMediaQuery";
import { useReveal } from "@/lib/useReveal";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── Fade / rise + blur on scroll into view ──────────────────────── */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  blur = true,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  blur?: boolean;
  className?: string;
}) {
  const { ref, inView } = useReveal<HTMLDivElement>();
  const reduced = useReducedMotion();
  const show = inView || reduced;

  const hidden = reduced
    ? { opacity: 0 }
    : { opacity: 0, y, filter: blur ? "blur(9px)" : "blur(0px)" };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={hidden}
      animate={show ? { opacity: 1, y: 0, filter: "blur(0px)" } : hidden}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ── Reliable list-item reveal ───────────────────────────────────── */
export function RevealItem({
  children,
  className,
  delay = 0,
  y = 26,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const { ref, inView } = useReveal<HTMLLIElement>();
  const reduced = useReducedMotion();
  const show = inView || reduced;
  const hidden = reduced ? { opacity: 0 } : { opacity: 0, y, filter: "blur(9px)" };

  return (
    <motion.li
      ref={ref}
      className={className}
      initial={hidden}
      animate={show ? { opacity: 1, y: 0, filter: "blur(0px)" } : hidden}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.li>
  );
}

/* ── Masked line/word/char reveal for headings ───────────────────── */
export function SplitReveal({
  text,
  by = "word",
  className,
  delay = 0,
  stagger = 0.05,
  duration = 0.95,
  as: Tag = "span",
}: {
  text: string;
  by?: "word" | "char";
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  as?: ElementType;
}) {
  const { ref, inView } = useReveal<HTMLElement>("0px 0px -8% 0px");
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <Tag ref={ref} className={className}>
        {text}
      </Tag>
    );
  }

  const units = by === "char" ? Array.from(text) : text.split(" ");
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {units.map((unit, i) => (
        <Fragment key={i}>
          <span
            aria-hidden="true"
            style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top" }}
          >
            <motion.span
              style={{ display: "inline-block", willChange: "transform" }}
              initial={{ y: "115%" }}
              animate={inView ? { y: 0 } : { y: "115%" }}
              transition={{ duration, delay: delay + i * stagger, ease: EASE }}
            >
              {unit}
            </motion.span>
          </span>
          {/* Inter-word space kept outside the clip so it never collapses. */}
          {by === "word" && i < units.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}

/* ── Magnetic hover for select interactive text ──────────────────── */
export function Magnetic({
  children,
  strength = 0.35,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 160, damping: 15, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 160, damping: 15, mass: 0.3 });
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const enabled = !touch && !reduced;

  return (
    <motion.span
      ref={ref}
      className={className}
      style={{ x: sx, y: sy, display: "inline-block" }}
      onPointerMove={(e) => {
        if (!enabled || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
