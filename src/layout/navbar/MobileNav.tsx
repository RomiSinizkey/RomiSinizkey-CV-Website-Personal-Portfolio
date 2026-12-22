import { Menu, X } from "lucide-react";
import { SECTION_NAMES, SECTIONS, type SectionName } from "@/data/navigation";
import { useDismissableMenu } from "@/hooks/useDismissableMenu";
import { cn } from "@/lib/utils";
import NavIcon from "./NavIcon";
import SectionLink from "./SectionLink";
import "./MobileNav.css";

interface MobileNavProps {
  activeSection: SectionName | undefined;
  onSelect: (section: SectionName) => void;
}

/** Phones (<= 640px): a round menu button that opens a dropdown with every destination. */
export default function MobileNav({ activeSection, onSelect }: MobileNavProps) {
  const { isOpen, close, toggle, triggerRef, panelRef, panelId, onPanelBlur } =
    useDismissableMenu<HTMLElement>("(max-width: 640px)");

  const onItemSelect = (section: SectionName) => {
    close(true);
    onSelect(section);
  };

  return (
    <div className={cn("mobileNav", isOpen && "isOpen")}>
      <button
        ref={triggerRef}
        type="button"
        className="mobileNavTrigger"
        aria-label="Navigation menu"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
      >
        <Menu className="mobileNavIcon mobileNavIconOpen" size={20} strokeWidth={2} aria-hidden="true" />
        <X className="mobileNavIcon mobileNavIconClose" size={20} strokeWidth={2} aria-hidden="true" />
      </button>

      <div className="mobileNavBackdrop" aria-hidden="true" />

      <nav ref={panelRef} id={panelId} className="mobileNavPanel" aria-label="Primary" onBlur={onPanelBlur}>
        <ul className="mobileNavList">
          {SECTION_NAMES.map((name) => (
            <li key={name}>
              <SectionLink section={name} isActive={name === activeSection} className="mobileNavLink" onSelect={onItemSelect}>
                <span className="mobileNavLinkIcon" aria-hidden="true"><NavIcon section={name} /></span>
                <span>{SECTIONS[name].label}</span>
              </SectionLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
