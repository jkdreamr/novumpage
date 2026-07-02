"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { nav, type SectionId } from "@/content/site";
import styles from "./Nav.module.css";

interface NavProps {
  active: SectionId;
  onNavigate: (id: SectionId) => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Nav({ active, onNavigate }: NavProps) {
  const [open, setOpen] = useState(false);
  const [brand, ...rest] = nav;

  const go = (id: SectionId) => {
    onNavigate(id);
    setOpen(false);
  };

  // Lock scroll while the overlay menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={styles.header}>
      <nav className={styles.bar} aria-label="Primary">
        <a
          href={`#${brand.id}`}
          className={styles.brand}
          aria-current={active === brand.id ? "true" : undefined}
          onClick={(e) => {
            e.preventDefault();
            go(brand.id);
          }}
        >
          {brand.label}
        </a>

        <ul className={styles.links}>
          {rest.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={styles.link}
                data-active={active === item.id ? "true" : undefined}
                aria-current={active === item.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className={styles.menuToggle}
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="nav-menu"
            className={styles.overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <ul className={styles.overlayList}>
              {nav.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.55, delay: 0.05 * i, ease: EASE }}
                >
                  <a
                    href={`#${item.id}`}
                    className={styles.overlayLink}
                    data-active={active === item.id ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
