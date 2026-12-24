import { profile } from "@/data/profile";
import { SectionLayout } from "./SectionLayout";

export function LanguagesSection() {
  return (
    <SectionLayout heading="Languages" embedded>
      <div className="card">{profile.languages.join(", ")}</div>
    </SectionLayout>
  );
}
