import type { MouseEvent, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { sectionId, type SectionName } from "@/data/navigation";
import { cn } from "@/lib/utils";

interface SectionLinkProps {
  section: SectionName;
  isActive: boolean;
  className: string;
  onSelect: (section: SectionName) => void;
  children: ReactNode;
}

/** A navbar link. The href is a real address, so it can be copied or opened in a new tab. */
export default function SectionLink({ section, isActive, className, onSelect, children }: SectionLinkProps) {
  const { pathname } = useLocation();

  const onClick = (event: MouseEvent) => {
    // Ctrl/Cmd/Shift/Alt + click: leave it to the browser (new tab, new window, download).
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onSelect(section);
  };

  return (
    <a
      href={`#${sectionId(section)}`}
      onClick={onClick}
      className={cn(className, isActive && "isActive")}
      aria-current={isActive ? (pathname === "/" ? "location" : "page") : undefined}
    >
      {children}
    </a>
  );
}
