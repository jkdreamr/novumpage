"use client";

import { useCallback } from "react";
import Nav from "./Nav";
import ProgressRail from "./ProgressRail";
import { useActiveSection } from "@/lib/useActiveSection";
import { useSmoothScroll } from "@/lib/SmoothScroll";
import type { SectionId } from "@/content/site";

// Module-level constant → stable identity, so the observer effect runs once.
const IDS: SectionId[] = ["landing", "labs", "studio", "hyphen", "team"];

export default function Chrome() {
  const active = useActiveSection(IDS);
  const { scrollTo } = useSmoothScroll();
  const onNavigate = useCallback(
    (id: SectionId) => scrollTo(`#${id}`),
    [scrollTo],
  );

  return (
    <>
      <Nav active={active} onNavigate={onNavigate} />
      <ProgressRail active={active} />
    </>
  );
}
