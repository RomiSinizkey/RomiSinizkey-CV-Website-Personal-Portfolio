import { QuickLinks } from "@/components/hero/QuickLinks";
import { sectionTitle } from "@/data/navigation";
import { SectionLayout } from "./SectionLayout";
import "./ContactSection.css";

/** The same links as in the hero, for visitors who have read to the end. */
export function ContactSection() {
  return (
    <div className="contact">
      <SectionLayout heading={sectionTitle("contact")} embedded>
        <QuickLinks emailLabel="Email" />
      </SectionLayout>
    </div>
  );
}
