import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { SECTION_NAMES, sectionForPath, sectionId, type SectionName } from "@/data/navigation";
import { sectionScrollTop } from "@/lib/scrollToSection";

// A section is in view once it starts above a line a third of the way down the screen. On tall screens that could be
// past a whole short section, hence a maximum.
const LINE_SCREEN_SHARE = 0.35;
const MAX_LINE_PX = 280;
// Phones report fractions of a pixel, and their toolbars change the screen height a little.
const PAGE_END_PX = 24;
const ARRIVED_PX = 2;

function distanceTo(section: HTMLElement) {
  return Math.abs(window.scrollY - sectionScrollTop(section));
}

/**
 * The section the navbar highlights: on Home the one in view, elsewhere the page's own.
 *
 * Call `holdActiveSection` when the visitor picks a destination. It is highlighted at once and stays so while the page
 * scrolls towards it, instead of lighting up every section on the way.
 */
export function useActiveSection() {
  const { pathname } = useLocation();
  const [sectionInView, setSectionInView] = useState<SectionName>("home");
  // The picked destination, and how far away it was at the last scroll event.
  const heldRef = useRef<{ name: SectionName; distance: number } | null>(null);

  const holdActiveSection = useCallback((name: SectionName) => {
    const section = document.getElementById(sectionId(name)); // null on other pages, until Home is shown
    const distance = section ? distanceTo(section) : Number.POSITIVE_INFINITY;
    heldRef.current = distance < ARRIVED_PX ? null : { name, distance };
    setSectionInView(name);
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;

    const sections = SECTION_NAMES.flatMap((name) => {
      const element = document.getElementById(sectionId(name));
      return element ? [{ name, element }] : [];
    });
    if (sections.length === 0) return;

    /** Whether the page is still on its way to the picked section, or has just arrived. Moving away ends it. */
    const isHeld = () => {
      const held = heldRef.current;
      const section = sections.find(({ name }) => name === held?.name);
      if (!held || !section) return false;

      const distance = distanceTo(section.element);
      const isApproaching = distance <= held.distance;
      heldRef.current = isApproaching && distance >= ARRIVED_PX ? { ...held, distance } : null;
      return isApproaching;
    };

    // The only rule for "in view": the last section that has started above the line. It holds for sections of any
    // height. A second source, such as an IntersectionObserver, would disagree with it between sections and make the
    // highlight jump back and forth.
    const updateSectionInView = () => {
      if (isHeld()) return;

      const line = window.scrollY + Math.min(window.innerHeight * LINE_SCREEN_SHARE, MAX_LINE_PX);
      const started = sections.filter(({ element }) => element.offsetTop <= line);
      // The last section can be too short to reach the line, so it counts once the page is at its end.
      const pageEnd = document.documentElement.scrollHeight - PAGE_END_PX;
      const isAtEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= pageEnd;
      const inView = isAtEnd ? sections.at(-1) : started.at(-1);
      setSectionInView((inView ?? sections[0]).name);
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
