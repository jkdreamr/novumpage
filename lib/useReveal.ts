"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reveal-on-scroll trigger backed by a plain IntersectionObserver. Framer's
 * useInView proved unreliable for below-the-fold elements in this setup, so we
 * own the observer directly. Fires once, then disconnects.
 */
export function useReveal<T extends HTMLElement = HTMLElement>(
  margin = "0px 0px -12% 0px",
) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            io.disconnect();
            break;
          }
        }
      },
      { root: null, rootMargin: margin, threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin, inView]);

  return { ref, inView };
}
