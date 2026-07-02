"use client";

import Lenis from "lenis";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useReducedMotion } from "@/lib/useMediaQuery";

type ScrollTarget = string | number | HTMLElement;

interface SmoothScrollApi {
  scrollTo: (target: ScrollTarget) => void;
}

const SmoothScrollContext = createContext<SmoothScrollApi>({
  scrollTo: () => {},
});

export const useSmoothScroll = () => useContext(SmoothScrollContext);

/**
 * Momentum smooth-scroll for editorial pacing. Fully bypassed under
 * `prefers-reduced-motion`, where anchor navigation falls back to a native
 * instant jump. Lenis drives the real document scroll position, so
 * `window.scrollY` (used by the WebGL layer and the progress rail) stays
 * correct.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollTo: (target) => {
        const lenis = lenisRef.current;
        if (lenis) {
          lenis.scrollTo(target, { offset: 0, duration: 1.2 });
          return;
        }
        // Reduced-motion / not initialised → native, accessible jump.
        if (typeof target === "number") {
          window.scrollTo(0, target);
        } else if (typeof target === "string") {
          document
            .querySelector(target)
            ?.scrollIntoView({ behavior: "auto", block: "start" });
        } else {
          target.scrollIntoView({ behavior: "auto", block: "start" });
        }
      },
    }),
    [],
  );

  return (
    <SmoothScrollContext.Provider value={api}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
