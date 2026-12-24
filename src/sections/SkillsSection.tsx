import { Fragment } from "react";
import { sectionTitle } from "@/data/navigation";
import { profile } from "@/data/profile";
import { SectionLayout } from "./SectionLayout";

/** Lets "PostgreSQL/MariaDB/MySQL" continue on the next line in a narrow column. */
function breakAfterSlashes(text: string) {
  return text.split("/").map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ));
}

export function SkillsSection() {
  return (
    <SectionLayout heading={sectionTitle("skills")} embedded>
      <div className="card grid gap-7 md:grid-cols-3 md:gap-11">
        {profile.skills.map(({ group, items }) => (
          <div key={group}>
            <h3 className="card-title">{group}</h3>
            <div className="mt-2.5 text-balance">{breakAfterSlashes(items.join(", "))}</div>
          </div>
        ))}
      </div>
    </SectionLayout>
  );
}
