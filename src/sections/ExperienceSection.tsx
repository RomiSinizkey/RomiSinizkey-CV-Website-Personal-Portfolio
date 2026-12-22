import { profile } from "@/data/profile";
import { TimelineSection } from "./TimelineSection";

const entries = profile.experience.map(({ title, company, years, bullets }) => ({
  title,
  organization: company,
  years,
  details: bullets,
}));

export function ExperienceSection({ embedded = false }: { embedded?: boolean }) {
  return <TimelineSection heading="Experience" entries={entries} embedded={embedded} />;
}
