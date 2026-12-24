import { sectionTitle } from "@/data/navigation";
import { profile } from "@/data/profile";
import { SectionLayout } from "./SectionLayout";

export function ExperienceSection({ embedded = false }: { embedded?: boolean }) {
  const SubHeading = embedded ? "h3" : "h2";

  return (
    <SectionLayout heading={sectionTitle("experience")} embedded={embedded}>
      <div className="grid gap-6">
        {profile.experience.map(({ title, company, years, bullets }) => (
          <div key={`${company}-${title}`} className="card grid gap-6 lg:grid-cols-[250px_1fr] lg:gap-10">
            <div>
              <SubHeading className="card-title">{title}</SubHeading>
              <p>{company}</p>
              <p className="text-muted">{years}</p>
            </div>
            <ul className="grid max-w-[40em] list-disc gap-3 pl-[1.1em] marker:text-(--brand)">
              {bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </SectionLayout>
  );
}
