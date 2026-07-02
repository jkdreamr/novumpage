# NOVUM

An artist-led creative technology company. Single-page site built around a
live WebGL liquid-glass field, restrained kinetic motion, and editorial
minimalism.

## Stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **WebGL2** (hand-written GLSL, no three.js) for the liquid-glass background
- **Framer Motion** for reveals, the kinetic reel, and magnetic hover
- **Lenis** for smooth scroll (auto-disabled under reduced motion)
- Plain CSS + CSS Modules (no UI framework) for precise, editorial control

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start   # production
```

Deploy: push to a Git host and import into Vercel (zero config), or run
`npm run build` and serve the `.next` output on any Node host.

## Editing content

Everything editable lives in one file: **`content/site.ts`** — all copy,
navigation, the section labels, and the team list. Team members support
optional `instagram` / `linkedin` fields that render automatically when set:

```ts
{ name: "Joshua Koo", role: "Systems and code", instagram: "https://…" }
```

## Structure

- `app/` — layout (fonts, metadata), global tokens (`globals.css`), page
- `components/GlassCanvas/` — the WebGL liquid-glass system (shader + harness)
- `components/sections/` — Landing, Labs, Studio, Hyphen, Team, Close
- `components/ui/Motion.tsx` — reveal / split-text / magnetic primitives
- `components/Nav.tsx`, `ProgressRail.tsx` — fixed chrome and chapter rail
- `lib/` — reduced-motion, in-view, smooth-scroll, math helpers

## Accessibility & performance

- Full `prefers-reduced-motion` support (static frosted fallback, no Lenis)
- WebGL degrades to a CSS fallback if the context is unavailable or slow
  (DPR + render-scale caps, FPS guard, paused when the tab is hidden)
- Keyboard navigation, visible focus states, skip link, semantic headings
