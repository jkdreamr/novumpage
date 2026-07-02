"use client";

import { MotionConfig } from "framer-motion";
import { SmoothScroll } from "@/lib/SmoothScroll";
import type { ReactNode } from "react";

/**
 * Client-side providers. `reducedMotion="user"` makes every Framer Motion
 * animation honour the OS preference automatically.
 */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>{children}</SmoothScroll>
    </MotionConfig>
  );
}
