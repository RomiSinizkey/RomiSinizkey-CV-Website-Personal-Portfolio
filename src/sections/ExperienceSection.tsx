import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { sectionTitle } from "@/data/navigation";
import { profile, type ExperienceItem } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { SectionLayout } from "./SectionLayout";
import "./ExperienceSection.css";

/** The timeline fills down to this part of the screen height, about where people read. */
const READING_LINE = 0.62;

/** A timeline of roles, newest first. The newest one starts open; any number can be open at once. */
export function ExperienceSection({ embedded = false }: { embedded?: boolean }) {
  const { railRef, reached } = useTimeline();

  return (
    <SectionLayout heading={sectionTitle("experience")} embedded={embedded}>
      <div className="timeline">
        <div ref={railRef} className="timeline-rail" aria-hidden="true">
          <div className="timeline-fill" />
        </div>
        <ol>
          {profile.experience.map((role, index) => (
            <li key={`${role.company}-${role.title}`} className={cn("timeline-item", index < reached && "is-reached")}>
              <span className="timeline-ring" aria-hidden="true" />
              <p className="timeline-dates">{role.years}</p>
              <RoleCard role={role} startsOpen={index === 0} heading={embedded ? "h3" : "h2"} />
            </li>
          ))}
        </ol>
      </div>
    </SectionLayout>
  );
}

function RoleCard({ role, startsOpen, heading: Heading }: { role: ExperienceItem; startsOpen: boolean; heading: "h2" | "h3" }) {
  const [isOpen, setIsOpen] = useState(startsOpen);
  const detailsId = useId();
  const { title, company, type, summary, tech, bullets } = role;

  return (
    <div className={cn("card role-card", isOpen && "is-open")}>
      <div className="role-overview">
        <Heading className="role-title">
          <button type="button" aria-expanded={isOpen} aria-controls={detailsId} onClick={() => setIsOpen(!isOpen)}>
            {title}
          </button>
        </Heading>
        <ChevronDown className="role-chevron" size={22} aria-hidden="true" />
        <p>
          <span className="role-company">{company}</span>
          {type && <span className="text-muted">, {type}</span>}
        </p>
        <p className="role-summary">{summary}</p>
        <ul className="role-tech" aria-label="Technologies">
          {tech.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
      <div id={detailsId} className="role-details">
        <ul>
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Fills the rail while the page scrolls, and counts the roles it has reached. With reduced motion it is full from the start. */
function useTimeline() {
  const railRef = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const rail = railRef.current!;
    const fill = rail.firstElementChild as HTMLElement;
    const rings = rail.parentElement!.querySelectorAll(".timeline-ring");
    let frameId = 0;

    const update = () => {
      frameId = 0;
      // At the end of the page nothing more can scroll up to the reading line.
      const isAtEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const line = reducedMotion || isAtEnd ? Infinity : window.innerHeight * READING_LINE;
      const { top, height } = rail.getBoundingClientRect();
      fill.style.transform = `scaleY(${Math.min(1, Math.max(0, (line - top) / height))})`;
      setReached([...rings].filter((ring) => ring.getBoundingClientRect().top <= line).length);
    };
    const schedule = () => {
      if (frameId === 0) frameId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule); // opening a card moves the ones below it
    observer.observe(rail);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [reducedMotion]);

  return { railRef, reached };
}
