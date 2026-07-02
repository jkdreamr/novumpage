"use client";

import { team, type TeamMember } from "@/content/site";
import { RevealItem, SplitReveal } from "@/components/ui/Motion";
import styles from "./Team.module.css";

function Row({ member, index }: { member: TeamMember; index: number }) {
  const links = [
    member.instagram && { label: "Instagram", href: member.instagram },
    member.linkedin && { label: "LinkedIn", href: member.linkedin },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <RevealItem className={styles.row} delay={index * 0.09}>
      <span className={styles.name}>{member.name}</span>
      <span className={styles.meta}>
        <span className={styles.role}>{member.role}</span>
        {links.length > 0 && (
          <span className={styles.links}>
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className={styles.link}
                target="_blank"
                rel="noreferrer"
              >
                {l.label}
              </a>
            ))}
          </span>
        )}
      </span>
    </RevealItem>
  );
}

export default function Team() {
  return (
    <section id="team" className={styles.section} aria-labelledby="team-title">
      <div className={styles.scrim} aria-hidden="true" />
      <h2 id="team-title" className={styles.title}>
        <SplitReveal text={team.title} by="char" stagger={0.05} />
      </h2>

      <ul className={styles.list}>
        {team.members.map((member, i) => (
          <Row key={member.name} member={member} index={i} />
        ))}
      </ul>
    </section>
  );
}
