import { Fragment, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigationType, useOutletContext } from "react-router-dom";
import { UnderConstructionNotice } from "@/components/effects/UnderConstructionNotice";
import { UnderConstructionOverlay } from "@/components/effects/UnderConstructionOverlay";
import { HeroTitle } from "@/components/hero/HeroTitle";
import { NameLogo } from "@/components/hero/NameLogo";
import { QuickLinks } from "@/components/hero/QuickLinks";
import { ScrollHint } from "@/components/hero/ScrollHint";
import {
  isUnderConstruction, SECTION_NAMES, SECTIONS, sectionId, sectionTitle, type SectionName,
} from "@/data/navigation";
import { cn } from "@/lib/cn";
import { scrollToSection } from "@/lib/scrollToSection";
import { AboutSection } from "@/sections/AboutSection";
import { ContactSection } from "@/sections/ContactSection";
import { EducationSection } from "@/sections/EducationSection";
import { ExperienceSection } from "@/sections/ExperienceSection";
import { ProjectsSection } from "@/sections/ProjectsSection";
import { SkillsSection } from "@/sections/SkillsSection";

/** The part of the screen that unfinished sections may fill before the overlay covers it. */
const OVERLAY_SCREEN_SHARE = 1 / 3;

/** How precisely the visible part of a section is followed: in steps of 5% of its height. */
const VISIBILITY_STEPS = Array.from({ length: 21 }, (_, step) => step / 20);

type ContentSection = Exclude<SectionName, "home">;

/** Everything below the hero. The order on the page comes from SECTION_NAMES. */
const contentSections = SECTION_NAMES.filter((name): name is ContentSection => name !== "home");

const SECTION_CONTENT: Record<ContentSection, ReactNode> = {
  about: <AboutSection embedded />,
  projects: <ProjectsSection embedded />,
  experience: <ExperienceSection embedded />,
  skills: <SkillsSection />,
  education: <EducationSection embedded />,
  contact: <ContactSection />,
};

/**
 * Whether unfinished sections fill enough of the screen for the Under Construction overlay to show.
 * Not shared with the navbar's useActiveSection, which switches at a different scroll position.
 */
function useIsUnfinishedInView() {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const visibleHeights = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        // Only sections that changed are reported, so the others keep their last known height.
        entries.forEach(({ target, intersectionRect }) => visibleHeights.set(target, intersectionRect.height));
        const height = [...visibleHeights.values()].reduce((sum, visible) => sum + visible, 0);
        const screenHeight = entries[0].rootBounds?.height ?? window.innerHeight;
        setIsInView(height > screenHeight * OVERLAY_SCREEN_SHARE);
      },
      { threshold: VISIBILITY_STEPS, rootMargin: "-10% 0px -10% 0px" }
    );

    contentSections.filter(isUnderConstruction).forEach((name) => {
      const element = document.getElementById(sectionId(name));
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return isInView;
}

/** Scrolls to the section named in the link that led here (`state.scrollTo`), if any. */
function useScrollToLinkedSection() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { isInitialEntry } = useOutletContext<{ isInitialEntry: boolean }>();

  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!target) return;
    // Back/forward return to where the visitor was, not to the section first linked to. A refresh is also
    // "POP", but still scrolls to the section.
    if (navigationType === "POP" && !isInitialEntry) return;

    // The font changes how text wraps, and with it where every section starts, so measure once it is there.
    requestAnimationFrame(() => void document.fonts.ready.then(() => scrollToSection(target)));
  }, [location.state, navigationType, isInitialEntry]);
}

export function HomePage() {
  const isUnfinishedInView = useIsUnfinishedInView();
  useScrollToLinkedSection();

  return (
    <div className="relative w-full overflow-x-hidden">
      {isUnfinishedInView && <UnderConstructionOverlay />}

      <section
        id={sectionId("home")}
        className="relative flex min-h-screen flex-col items-center justify-center px-4 pt-28 pb-14"
      >
        <div className="pointer-events-auto absolute top-4 left-4 z-30">
          <NameLogo />
        </div>

        {/* Centered in the space below the fixed navbar (the top padding clears it). The section grows
            instead of overlapping the navbar when the content is taller than a short phone screen. */}
        <div className="relative z-20 flex w-full flex-col items-center">
          <HeroTitle />
          <QuickLinks />
        </div>

        <ScrollHint />
      </section>

      {contentSections.map((name) => (
        <Fragment key={name}>
          {isUnderConstruction(name) && (
            <UnderConstructionNotice as="h2" heading={sectionTitle(name)}>
              This section is under construction.
            </UnderConstructionNotice>
          )}
          <section
            id={sectionId(name)}
            // Unfinished sections are always inert (no focus, clicks or screen readers), not only while the
            // overlay shows, so Tab can never slip into them from Home or About.
            inert={isUnderConstruction(name)}
            className={cn("section", !SECTIONS[name].underConstruction && "section-finished")}
          >
            {SECTION_CONTENT[name]}
          </section>
        </Fragment>
      ))}
    </div>
  );
}
