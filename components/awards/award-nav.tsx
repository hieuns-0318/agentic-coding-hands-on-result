"use client";

/**
 * AwardNav — sticky left navigation for /award-information (node mms_C_Menu list).
 *
 * Client island: an IntersectionObserver scrollspy highlights the award block
 * currently in view (TC ID-9/10/11), and clicking an item smooth-scrolls to its
 * block. Exactly one item is active at a time. Labels are resolved server-side
 * and passed in, so this island stays free of i18n/server dependencies.
 */

import { useEffect, useRef, useState } from "react";
import { TargetIcon } from "./award-icons";

export interface AwardNavItem {
  slug: string;
  label: string;
}

interface AwardNavProps {
  items: AwardNavItem[];
}

export function AwardNav({ items }: AwardNavProps) {
  const [activeSlug, setActiveSlug] = useState(items[0]?.slug ?? "");
  // Tracks which blocks are currently within the scrollspy band.
  const visibleRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.slug))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = visibleRef.current;
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // Active = topmost (in document order) block within the band; when none
        // is in the band (e.g. scrolled above all blocks after a click), fall
        // back to the first item so exactly one stays active and no stale
        // click-selected item lingers.
        const next = items.find((item) => visible.has(item.slug));
        setActiveSlug(next?.slug ?? items[0]?.slug ?? "");
      },
      // Band sits just below the 80px sticky header down to ~45% of viewport.
      { rootMargin: "-88px 0px -55% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    const target = document.getElementById(slug);
    if (!target) return; // invalid section → no-op, no JS error (TC ID-13)
    event.preventDefault();
    setActiveSlug(slug);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${slug}`);
  };

  return (
    <nav className="award-nav" aria-label="Award categories">
      <ul className="award-nav__list">
        {items.map((item) => {
          const isActive = item.slug === activeSlug;
          return (
            <li key={item.slug}>
              <a
                href={`#${item.slug}`}
                onClick={(e) => handleClick(e, item.slug)}
                aria-current={isActive ? "location" : undefined}
                className={`award-nav__link${isActive ? " award-nav__link--active" : ""}`}
              >
                <TargetIcon className="award-nav__icon" size={20} />
                <span>{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
