/**
 * ─────────────────────────────────────────────────────────────────────────
 *  NOVUM — SITE CONTENT & CONFIG
 * ─────────────────────────────────────────────────────────────────────────
 *  Single source of truth for every word and every name on the site. Edit
 *  copy, section labels, navigation, and team members here. No component
 *  needs to be touched to change the text.
 *
 *  Team roles are intentionally abstract practice descriptors (not job
 *  titles). Change `role`, `name`, order, or `signature` freely.
 * ─────────────────────────────────────────────────────────────────────────
 */

export type SectionId = "landing" | "labs" | "studio" | "hyphen" | "team";

export interface NavItem {
  /** Anchor target, matches a <section id>. */
  id: SectionId;
  /** Label shown in the navigation. */
  label: string;
}

export interface TeamMember {
  name: string;
  /** Abstract practice descriptor, NOT a job title. Edit freely. */
  role: string;
  /** Optional profile links, rendered only when present. Add later. */
  instagram?: string;
  linkedin?: string;
}

export const nav: NavItem[] = [
  { id: "landing", label: "NOVUM" },
  { id: "labs", label: "Labs" },
  { id: "studio", label: "Studio" },
  { id: "hyphen", label: "Hyphen" },
  { id: "team", label: "Team" },
];

export const landing = {
  title: "NOVUM",
  lede: "An artist-led creative technology company for music, art, design, and physical experience.",
  support: "Artists building the tools behind their art.",
};

export const labs = {
  title: "Novum Labs",
  lede: "Tools, systems, and interaction modules that help artists create, showcase, and expand their work.",
  support: "Digital, physical, and live.",
  /** Micro-labels revealed on pointer interaction. */
  modules: ["Author", "Showcase", "Participate", "Perform"],
};

export const studio = {
  title: "Novum Studio",
  lede: "Music, art, design, film, performance, and new ways of making culture.",
  support: "Where emerging tools become work people care about.",
  /** Words that recompose along the studio reel as you scroll. */
  reel: ["Music", "Art", "Design", "Film", "Performance"],
};

export const hyphen = {
  title: "Hyphen",
  lede: "Novum’s physical creative-technology home.",
  support: "Showroom. Testbed. Residency space. Gathering point.",
  /** Tiny labels revealed only on interaction. */
  labels: ["Salons", "Residencies", "Showcases", "Launches"],
};

export const team = {
  title: "Team",
  members: [
    { name: "Joshua Koo", role: "Systems and code" },
    { name: "Anna Matsumoto", role: "Image and space" },
    { name: "Cole Lee", role: "Sound and motion" },
    // Add links when ready, e.g. instagram: "https://instagram.com/…"
  ] satisfies TeamMember[],
};

export const close = {
  line: "Artists building the tools behind their art.",
  copyright: "© NOVUM",
};

export const meta = {
  title: "NOVUM, artist-led creative technology",
  description:
    "NOVUM is an artist-led creative technology company for music, art, design, and physical experience. Labs, Studio, and Hyphen. Artists building the tools behind their art.",
};

const site = { nav, landing, labs, studio, hyphen, team, close, meta };
export default site;
