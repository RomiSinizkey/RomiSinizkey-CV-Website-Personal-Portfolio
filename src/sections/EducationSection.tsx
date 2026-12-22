import { profile } from "@/data/profile";
import { TimelineSection } from "./TimelineSection";

const entries = profile.education.map(({ degree, institution, years, details }) => ({
  title: degree,
  organization: institution,
  years,
  details,
}));

export function EducationSection({ embedded = false }: { embedded?: boolean }) {
  return <TimelineSection heading="Education" entries={entries} embedded={embedded} />;
}
