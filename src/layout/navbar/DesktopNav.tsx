import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import { SECTION_NAMES, SECTIONS, sectionId, type SectionName } from "@/data/navigation";
import { useDismissableMenu } from "@/hooks/useDismissableMenu";
import { cn } from "@/lib/utils";
import NavIcon from "./NavIcon";
import SectionLink from "./SectionLink";
import "./DesktopNav.css";

const mainSections = SECTION_NAMES.filter((name) => !SECTIONS[name].inMoreMenu);
const moreSections = SECTION_NAMES.filter((name) => SECTIONS[name].inMoreMenu);

interface DesktopNavProps {
  activeSection: SectionName | undefined;
  onSelect: (section: SectionName) => void;
}

/** Desktop and tablet (>= 641px): a floating glass bar with a "More" dropdown. */
export default function DesktopNav({ activeSection, onSelect }: DesktopNavProps) {
  const { isOpen, open, close, toggle, triggerRef, panelRef, panelId, onPanelBlur } =
    useDismissableMenu<HTMLDivElement>("not all and (max-width: 640px)");

  const navRef = useRef<HTMLElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const activeMain = mainSections.find((name) => name === activeSection);
  const activeInMore = moreSections.find((name) => name === activeSection);

  // Move the sliding highlight under the current main item (hidden when the current section is inside
  // "More", which then shows an orange dot). Re-measured when the bar resizes (fonts, breakpoints).
  useLayoutEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;

    const place = () => {
      const link = activeMain ? nav.querySelector<HTMLElement>(`a[href="#${sectionId(activeMain)}"]`) : null;
      if (!link || link.offsetWidth === 0) {
        indicator.style.opacity = "0";
        return;
      }
      indicator.style.opacity = "1";
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    };

    place();
    // Enable the slide only after the first placement, so it doesn't animate in from the left on load.
    const frame = requestAnimationFrame(() => indicator.classList.add("isReady"));
    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(nav);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [activeMain]);

  // Arrow keys: on "More" they open the dropdown; inside it they move between items.
  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    }
  };

  const onPanelKeyDown = (event: KeyboardEvent) => {
    const links = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("a") ?? []);
    const index = links.indexOf(document.activeElement as HTMLElement);
    const target =
      event.key === "ArrowDown" ? links[(index + 1) % links.length]
      : event.key === "ArrowUp" ? links[(index - 1 + links.length) % links.length]
      : event.key === "Home" ? links[0]
      : event.key === "End" ? links[links.length - 1]
      : null;
    if (target) {
      event.preventDefault();
      target.focus();
    }
  };

  const onMainSelect = (section: SectionName) => {
    close();
    onSelect(section);
  };

  const onMoreSelect = (section: SectionName) => {
    close(true);
    onSelect(section);
  };

  return (
    <header className="topNav">
      <nav ref={navRef} className="pillNav" aria-label="Primary">
        <span ref={indicatorRef} className="pillIndicator" aria-hidden="true" />
        <ul className="pillList">
          {mainSections.map((name) => (
            <li key={name}>
              <SectionLink section={name} isActive={name === activeSection} className="pillLink" onSelect={onMainSelect}>
                <span className="pillLabel">
                  {SECTIONS[name].label}
                  {/* Orange "water" fill layer for the current item (visual only). */}
                  <span className="pillLabelFill" aria-hidden="true">{SECTIONS[name].label}</span>
                </span>
              </SectionLink>
            </li>
          ))}

          <li className="pillMore">
            <button
              ref={triggerRef}
              type="button"
              className={cn("pillLink pillMoreButton", isOpen && "isOpen", activeInMore && "hasActive")}
              aria-expanded={isOpen}
              aria-controls={panelId}
              aria-label={activeInMore ? `More, current section: ${SECTIONS[activeInMore].label}` : undefined}
              onClick={toggle}
              onKeyDown={onTriggerKeyDown}
            >
              More
              <ChevronDown className="pillMoreChevron" size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <div
              ref={panelRef}
              id={panelId}
              className={cn("pillMenu", isOpen && "isOpen")}
              onKeyDown={onPanelKeyDown}
              onBlur={onPanelBlur}
            >
              <ul className="pillMenuList">
                {moreSections.map((name) => (
                  <li key={name}>
                    <SectionLink section={name} isActive={name === activeSection} className="pillMenuLink" onSelect={onMoreSelect}>
                      <span className="pillMenuIcon" aria-hidden="true"><NavIcon section={name} /></span>
                      <span>{SECTIONS[name].label}</span>
                    </SectionLink>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        </ul>
      </nav>
    </header>
  );
}
