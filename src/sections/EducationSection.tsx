import { sectionTitle } from "@/data/navigation";
import { profile } from "@/data/profile";
import { SectionLayout } from "./SectionLayout";

/** Education, with the spoken languages beside it. */
export function EducationSection({ embedded = false }: { embedded?: boolean }) {
  const SubHeading = embedded ? "h3" : "h2";

  return (
    <SectionLayout heading={sectionTitle("education")} embedded={embedded}>
      <div className="card grid gap-7 md:grid-cols-[2fr_1fr] md:gap-11">
        <div className="grid gap-7">
          {profile.education.map(({ degree, institution, years, details }) => (
            <div key={`${institution}-${degree}`}>
              <SubHeading className="card-title">{degree}</SubHeading>
              <p>{institution}</p>
              <p className="text-muted">{years}</p>
              <ul className="mt-4">
                {details?.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div>
          <SubHeading className="card-title">Languages</SubHeading>
          <p>{profile.languages.join(", ")}</p>
        </div>
      </div>
    </SectionLayout>
  );
}
