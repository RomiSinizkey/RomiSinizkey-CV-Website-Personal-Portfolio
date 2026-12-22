import { useLocation, useNavigate } from "react-router-dom";
import { sectionId, type SectionName } from "@/data/navigation";
import { useActiveSection } from "@/hooks/useActiveSection";
import { scrollToSection } from "@/lib/scrollToSection";
import { DesktopNav } from "./DesktopNav";
import { MobileNav } from "./MobileNav";

/** Site navigation. Both layouts are always rendered; CSS shows one of them (phones: <= 640px). */
export function TopNavbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { activeSection, holdActiveSection } = useActiveSection();

  const goToSection = (section: SectionName) => {
    holdActiveSection(section);

    if (pathname === "/") {
      scrollToSection(sectionId(section));
    } else {
      navigate("/", { state: { scrollTo: sectionId(section) } }); // HomePage scrolls once it is shown
    }
  };

  return (
    <>
      <DesktopNav activeSection={activeSection} onSelect={goToSection} />
      <MobileNav activeSection={activeSection} onSelect={goToSection} />
    </>
  );
}
