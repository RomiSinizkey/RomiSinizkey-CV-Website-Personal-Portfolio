import { ExternalLink } from "lucide-react";
import { SECTIONS, sectionTitle } from "@/data/navigation";
import { profile, type ProjectItem } from "@/data/profile";
import { publicFile } from "@/lib/publicFile";
import { SectionLayout } from "./SectionLayout";
import "./ProjectsSection.css";

export function ProjectsSection({ embedded = false }: { embedded?: boolean }) {
  return (
    <SectionLayout heading={embedded ? sectionTitle("projects") : SECTIONS.projects.label} embedded={embedded}>
      <div className="project-grid">
        {profile.projects.map((project) => (
          <ProjectCard key={project.name} project={project} headingLevel={embedded ? "h3" : "h2"} />
        ))}
      </div>
    </SectionLayout>
  );
}

function ProjectCard({ project, headingLevel: Heading }: { project: ProjectItem; headingLevel: "h2" | "h3" }) {
  const { name, desc, tech, link, image } = project;

  return (
    <article className="card project-card">
      {image && <img src={publicFile(image.file)} alt={image.alt} loading="lazy" className="project-image" />}
      <div className="project-body">
        <Heading className="card-title">{name}</Heading>
        <p>{desc}</p>
        <p className="text-muted">{tech.join(", ")}</p>
        {link && (
          <a href={link} target="_blank" rel="noreferrer" className="project-link" aria-label={`View on GitHub: ${name}`}>
            View on GitHub
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
