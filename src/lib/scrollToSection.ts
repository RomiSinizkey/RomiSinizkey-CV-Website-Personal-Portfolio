import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Where the page scrolls to for a home-page section: a 24px gap above it, or the end of the page if that comes first.
 *
 * On a narrow desktop window the fixed navbar can come lower than the section's top padding, so the scroll stops a
 * little earlier when needed to keep the section's heading visible below the navbar.
 */
export function sectionScrollTop(section: HTMLElement) {
  let top = section.getBoundingClientRect().top + window.scrollY - 24;

  const heading = section.querySelector("h1, h2");
  const navbar = document.querySelector(".topNav");
  if (heading && navbar) {
    const headingTop = heading.getBoundingClientRect().top + window.scrollY;
    const navbarBottom = navbar.getBoundingClientRect().bottom;
    top = Math.min(top, headingTop - navbarBottom - 16);
  }

  return Math.max(0, Math.min(top, document.documentElement.scrollHeight - window.innerHeight));
}

/** Smooth-scrolls to a home-page section. With reduced motion it jumps there. */
export function scrollToSection(sectionId: string) {
  const section = document.getElementById(sectionId);
  if (!section) return;
  window.scrollTo({ top: sectionScrollTop(section), behavior: prefersReducedMotion() ? "instant" : "smooth" });
}
