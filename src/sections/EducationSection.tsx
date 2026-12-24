import { profile } from "@/data/profile";
import { SectionLayout } from "./SectionLayout";

export function EducationSection({ embedded = false }: { embedded?: boolean }) {
  return (
    <SectionLayout heading="Education" embedded={embedded}>
      <div className="grid gap-6">
        {profile.education.map(({ degree, institution, years, details }) => (
          <div key={`${institution}-${degree}`} className="card">
            <h3 className="card-title">{degree}</h3>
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
    </SectionLayout>
  );
}
