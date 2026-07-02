"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useMediaQuery";
import { clamp, damp } from "@/lib/math";
import { VERT, FRAG } from "./shaders";
import styles from "./GlassCanvas.module.css";

const SECTIONS = 5;

/** Render-scale tiers — backed off automatically by the FPS guard. */
const TIER = {
  high: { scale: 0.75 },
  low: { scale: 0.6 },
} as const;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[glass] shader compile error:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function GlassCanvas() {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (reduced) return; // reduced-motion → static CSS fallback, no GL loop
    const container = containerRef.current;
    if (!container) return;

    // Create the canvas imperatively so every mount (incl. StrictMode double
    // mount and HMR) gets a *fresh* element + context. A React-owned canvas
    // would hand back a lost context after loseContext() and every shader
    // would then fail to compile.
    const canvas = document.createElement("canvas");
    canvas.className = styles.canvas;
    container.appendChild(canvas);

    const glMaybe = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    if (!glMaybe) {
      canvas.remove();
      setFallback(true);
      return;
    }
    const gl = glMaybe; // non-null type → narrowing survives in closures

    // ── Program ──────────────────────────────────────────────────
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) {
      canvas.remove();
      setFallback(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[glass] link error:", gl.getProgramInfoLog(prog));
      canvas.remove();
      setFallback(true);
      return;
    }
    gl.useProgram(prog);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const u = {
      res: gl.getUniformLocation(prog, "uResolution"),
      time: gl.getUniformLocation(prog, "uTime"),
      pointer: gl.getUniformLocation(prog, "uPointer"),
      section: gl.getUniformLocation(prog, "uSection"),
      reveal: gl.getUniformLocation(prog, "uReveal"),
      light: gl.getUniformLocation(prog, "uLight"),
    };

    // ── State ────────────────────────────────────────────────────
    let mobile = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    let tier: "high" | "low" = mobile ? "low" : "high";
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let scrollEased = 0;
    let reveal = 0;

    const dprCap = () => Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

    function resize() {
      const scale = TIER[tier].scale;
      const w = Math.max(1, Math.floor(window.innerWidth * dprCap() * scale));
      const h = Math.max(1, Math.floor(window.innerHeight * dprCap() * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    }
    resize();

    // ── Inputs ───────────────────────────────────────────────────
    const onPointer = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onResize = () => {
      mobile = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
      resize();
    };
    let visible = true;
    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      if (visible) {
        last = performance.now();
        if (raf === 0) raf = requestAnimationFrame(frame);
      }
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost as EventListener, false);

    // ── Loop + FPS guard ─────────────────────────────────────────
    let raf = 0;
    const start = performance.now();
    let last = start;
    let warm = 0;
    let frames = 0;
    let acc = 0;
    let disposed = false;

    function downgradeOrFail() {
      if (tier === "high") {
        tier = "low";
        resize();
      } else {
        disposed = true;
        cancelAnimationFrame(raf);
        raf = 0;
        setFallback(true);
      }
    }

    function frame(now: number) {
      if (disposed) return;
      if (!visible) {
        raf = 0; // pause; visibilitychange restarts the loop
        return;
      }
      raf = requestAnimationFrame(frame);
      let dt = (now - last) / 1000;
      last = now;
      if (dt > 0.05) dt = 0.05;

      const time = (now - start) / 1000;

      cur.x = damp(cur.x, target.x, 6, dt);
      cur.y = damp(cur.y, target.y, 6, dt);
      const px = cur.x + Math.sin(time * 0.25) * 0.12;
      const py = cur.y + Math.cos(time * 0.2) * 0.1;

      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = clamp(window.scrollY / max);
      scrollEased = damp(scrollEased, p, 8, dt);
      const section = scrollEased * (SECTIONS - 1);

      reveal = damp(reveal, 1, 2.4, dt);

      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, time);
      gl.uniform2f(u.pointer, px, py);
      gl.uniform1f(u.section, section);
      gl.uniform1f(u.reveal, reveal);
      gl.uniform1f(u.light, 0); // single dark theme

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      warm++;
      if (warm > 24) {
        acc += dt;
        frames++;
        if (acc >= 0.7) {
          const fps = frames / acc;
          frames = 0;
          acc = 0;
          if ((tier === "high" && fps < 42) || (tier === "low" && fps < 26)) {
            downgradeOrFail();
          }
        }
      }
    }
    raf = requestAnimationFrame(frame);

    // ── Cleanup ──────────────────────────────────────────────────
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost as EventListener);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteVertexArray(vao);
      // Fresh canvas per mount → safe to free the context here (prevents the
      // context leak that otherwise exhausts the browser limit under HMR).
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [reduced]);

  return (
    <div ref={containerRef} className={styles.wrap} aria-hidden="true">
      {(reduced || fallback) && <div className={styles.fallback} />}
    </div>
  );
}
