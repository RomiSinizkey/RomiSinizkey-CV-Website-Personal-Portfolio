import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { SECTION_NAMES, sectionForPath, sectionId, type SectionName } from "@/data/navigation";

// How long a clicked destination stays highlighted while the page smooth-scrolls to it.
const CLICK_HOLD_MS = 1500;

/**
 * The section the navbar highlights: on Home the one in view, elsewhere the page's own.
 *
 * Call `holdActiveSection` when the visitor picks a destination. It is highlighted at once and stays so
 * until the scroll arrives (or CLICK_HOLD_MS passes), instead of lighting up every section on the way.
 */
export function useActiveSection() {
  const { pathname } = useLocation();
  const [sectionInView, setSectionInView] = useState<SectionName>("home");
  const heldRef = useRef<{ name: SectionName; until: number } | null>(null);

  const holdActiveSection = useCallback((name: SectionName) => {
    heldRef.current = { name, until: performance.now() + CLICK_HOLD_MS };
    setSectionInView(name);
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;

    const sections = SECTION_NAMES.flatMap((name) => {
      const element = document.getElementById(sectionId(name));
      return element ? [{ name, element }] : [];
    });
    if (sections.length === 0) return;

    // The only rule for "in view". A second one, such as an IntersectionObserver, would disagree with it
    // between sections and make the highlight jump back and forth.
    const updateSectionInView = () => {
      const targetY = window.scrollY + window.innerHeight * 0.35;
      let closest = sections[0].name;
      let bestDistance = Number.POSITIVE_INFINITY;

      sections.forEach(({ name, element }) => {
        const distance = Math.abs(element.offsetTop - targetY);
        if (distance < bestDistance) {
          bestDistance = distance;
          closest = name;
        }
      });

      const held = heldRef.current;
      if (held && closest !== held.name && performance.now() < held.until) return;
      heldRef.current = null;
      setSectionInView(closest);
    };

    updateSectionInView();
    window.addEventListener("scroll", updateSectionInView, { passive: true });
    window.addEventListener("resize", updateSectionInView);

    return () => {
      window.removeEventListener("scroll", updateSectionInView);
      window.removeEventListener("resize", updateSectionInView);
    };
  }, [pathname]);

  const activeSection = pathname === "/" ? sectionInView : sectionForPath(pathname);
  return { activeSection, holdActiveSection };
}
