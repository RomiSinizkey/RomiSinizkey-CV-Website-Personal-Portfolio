import { Fragment, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigationType, useOutletContext } from "react-router-dom";
import { UnderConstructionNotice } from "@/components/effects/UnderConstructionNotice";
import { UnderConstructionOverlay } from "@/components/effects/UnderConstructionOverlay";
import { HeroTitle } from "@/components/hero/HeroTitle";
import { NameLogo } from "@/components/hero/NameLogo";
import { QuickLinks } from "@/components/hero/QuickLinks";
import { isUnderConstruction, SECTION_NAMES, SECTIONS, sectionId, type SectionName } from "@/data/navigation";
import { scrollToSection } from "@/lib/scrollToSection";
import { cn } from "@/lib/cn";
import { AboutSection } from "@/sections/AboutSection";
import { EducationSection } from "@/sections/EducationSection";
import { ExperienceSection } from "@/sections/ExperienceSection";
import { LanguagesSection } from "@/sections/LanguagesSection";
import { ProjectsSection } from "@/sections/ProjectsSection";
import { SkillsSection } from "@/sections/SkillsSection";

type ContentSection = Exclude<SectionName, "home">;

/** Everything below the hero. The order on the page comes from SECTION_NAMES. */
const contentSections = SECTION_NAMES.filter((name): name is ContentSection => name !== "home");

const SECTION_CONTENT: Record<ContentSection, ReactNode> = {
  about: (
    <div className="mx-auto w-full max-w-7xl">
      <AboutSection embedded />
    </div>
  ),
  projects: <ProjectsSection embedded />,
  education: <EducationSection embedded />,
  experience: <ExperienceSection embedded />,
  skills: <SkillsSection />,
  languages: <LanguagesSection />,
};

/**
 * The section that fills most of the screen; decides when the Under Construction overlay shows.
 * Not shared with the navbar's useActiveSection, which switches at a different scroll position.
 */
function useMostVisibleSection() {
  const [mostVisible, setMostVisible] = useState<SectionName>("home");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const name = SECTION_NAMES.find((section) => sectionId(section) === visible?.target.id);
        if (name) setMostVisible(name);
      },
      { threshold: [0.2, 0.35, 0.5, 0.7], rootMargin: "-10% 0px -10% 0px" }
    );

    SECTION_NAMES.forEach((name) => {
      const element = document.getElementById(sectionId(name));
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return mostVisible;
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

    requestAnimationFrame(() => scrollToSection(target));
  }, [location.state, navigationType, isInitialEntry]);
}

export function HomePage() {
  const mostVisibleSection = useMostVisibleSection();
  useScrollToLinkedSection();

  return (
    <div className="relative w-full overflow-x-hidden">
      {isUnderConstruction(mostVisibleSection) && <UnderConstructionOverlay />}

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
      </section>

      {contentSections.map((name) => (
        <Fragment key={name}>
          {isUnderConstruction(name) && (
            <UnderConstructionNotice as="h2" heading={SECTIONS[name].label}>
              This section is under construction.
            </UnderConstructionNotice>
          )}
          <section
            id={sectionId(name)}
            // Unfinished sections are always inert (no focus, clicks or screen readers), not only while the
            // overlay shows, so Tab can never slip into them from Home or About.
            inert={isUnderConstruction(name)}
            className={cn("relative z-20 min-h-[120vh]", name === "about" ? "px-4 py-20 md:px-6 md:py-28" : "px-6 py-28")}
          >
            {SECTION_CONTENT[name]}
          </section>
        </Fragment>
      ))}
    </div>
  );
}
