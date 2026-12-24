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
// Safari before version 26 does not report the end of a scroll.
const HAS_SCROLL_END = "onscrollend" in window;
const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

function hasArrivedAt(section: HTMLElement) {
  return Math.abs(window.scrollY - sectionScrollTop(section)) < ARRIVED_PX;
}

/**
 * The section the navbar highlights: on Home the one in view, elsewhere the page's own.
 *
 * Call `holdActiveSection` when the visitor picks a destination. It is highlighted at once and stays so until the
 * page has scrolled there or the visitor scrolls elsewhere, instead of lighting up every section on the way.
 */
export function useActiveSection() {
  const { pathname } = useLocation();
  const [sectionInView, setSectionInView] = useState<SectionName>("home");
  const heldRef = useRef<SectionName | null>(null);

  const holdActiveSection = useCallback((name: SectionName) => {
    const section = document.getElementById(sectionId(name)); // null on other pages, until Home is shown
    heldRef.current = section && hasArrivedAt(section) ? null : name;
    setSectionInView(name);
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;

    const sections = SECTION_NAMES.flatMap((name) => {
      const element = document.getElementById(sectionId(name));
      return element ? [{ name, element }] : [];
    });
    if (sections.length === 0) return;

    // The only rule for "in view": the last section that has started above the line. It holds for sections of any
    // height. A second source, such as an IntersectionObserver, would disagree with it between sections and make the
    // highlight jump back and forth.
    const updateSectionInView = () => {
      if (heldRef.current) return;

      const line = window.scrollY + Math.min(window.innerHeight * LINE_SCREEN_SHARE, MAX_LINE_PX);
      const started = sections.filter(({ element }) => element.offsetTop <= line);
      // The last section can be too short to reach the line, so it counts once the page is at its end.
      const pageEnd = document.documentElement.scrollHeight - PAGE_END_PX;
      const isAtEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= pageEnd;
      const inView = isAtEnd ? sections.at(-1) : started.at(-1);
      setSectionInView((inView ?? sections[0]).name);
    };

    // Only arriving ends the hold here. A "scrollend" somewhere else says nothing: browsers can report the end of the
    // previous scroll after a new click.
    const endHoldOnArrival = () => {
      const held = sections.find(({ name }) => name === heldRef.current);
      if (held && hasArrivedAt(held.element)) heldRef.current = null;
    };

    const onScroll = () => {
      updateSectionInView();
      if (!HAS_SCROLL_END) endHoldOnArrival();
    };

    const onVisitorScroll = (event: Event) => {
      if (event instanceof KeyboardEvent && !SCROLL_KEYS.includes(event.key)) return;
      heldRef.current = null;
    };

    updateSectionInView();
    // On Back, the browser restores the position just after this, and not always with a "scroll" event.
    const restored = requestAnimationFrame(updateSectionInView);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateSectionInView);
    document.addEventListener("scrollend", endHoldOnArrival);
    document.addEventListener("wheel", onVisitorScroll, { passive: true });
    document.addEventListener("touchmove", onVisitorScroll, { passive: true });
    document.addEventListener("keydown", onVisitorScroll);

    return () => {
      cancelAnimationFrame(restored);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateSectionInView);
      document.removeEventListener("scrollend", endHoldOnArrival);
      document.removeEventListener("wheel", onVisitorScroll);
      document.removeEventListener("touchmove", onVisitorScroll);
      document.removeEventListener("keydown", onVisitorScroll);
    };
  }, [pathname]);

  const activeSection = pathname === "/" ? sectionInView : sectionForPath(pathname);
  return { activeSection, holdActiveSection };
}
