import { GraduationCap, History, MapPin, Rocket, type LucideIcon } from "lucide-react";
import { sectionTitle } from "@/data/navigation";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";
import { publicFile } from "@/lib/publicFile";
import { SectionLayout } from "./SectionLayout";
import "./AboutSection.css";

export function AboutSection({ embedded = false }: { embedded?: boolean }) {
  return (
    <SectionLayout heading={sectionTitle("about")} embedded={embedded}>
      <div className="about">
        <div className="about-text">
          <p>{profile.summary}</p>
          <QuickFacts />
        </div>
        <IdBadge hangsFromHeading={embedded} />
      </div>
    </SectionLayout>
  );
}

function QuickFacts() {
  const [education] = profile.education;
  const [pastRole] = profile.experience;

  const facts: [LucideIcon, string | undefined][] = [
    [MapPin, profile.location],
    [GraduationCap, education?.degree],
    [History, pastRole && `Former: ${pastRole.title} @ ${pastRole.company}${pastRole.type ? ` (${pastRole.type.toLowerCase()})` : ""}`],
    [Rocket, profile.availability],
  ];

  return (
    <ul className="about-facts">
      {facts.map(
        ([Icon, fact]) =>
          fact && (
            <li key={fact}>
              <Icon size={17} aria-hidden="true" />
              {fact}
            </li>
          )
      )}
    </ul>
  );
}

/** On the home page it hangs from beside the heading. Pages of their own have the Home link there. */
function IdBadge({ hangsFromHeading }: { hangsFromHeading: boolean }) {
  return (
    <div className={cn("idBadgeWrap", hangsFromHeading && "is-raised")}>
      <div className="idBadgeWire" />
      <div className="idBadgeClip" />

      <div className="idBadgeCard">
        <div className="idBadgeHole" />
        <div className="idBadgePhoto">
          <img src={publicFile("profile-photo.webp")} alt={`Portrait of ${profile.fullName}`} width={480} height={480} />
        </div>
        <p className="idBadgeName">{profile.fullName}</p>
        <p className="idBadgeRole">{profile.role}</p>
        <div className="idBadgeDivider" />
        <div className="idBadgeBarcode" />
      </div>
    </div>
  );
}
