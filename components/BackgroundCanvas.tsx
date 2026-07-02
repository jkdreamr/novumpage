"use client";

import dynamic from "next/dynamic";

// The WebGL layer is purely atmospheric — defer it so it never blocks first
// paint, and never server-render it.
const GlassCanvas = dynamic(() => import("./GlassCanvas/GlassCanvas"), {
  ssr: false,
  loading: () => null,
});

export default function BackgroundCanvas() {
  return <GlassCanvas />;
}
