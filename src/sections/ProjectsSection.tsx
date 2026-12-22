import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { profile, type ProjectItem } from "@/data/profile";

export function ProjectsSection({ embedded = false }: { embedded?: boolean }) {
  return (
    <div className="relative min-h-screen">
      {embedded ? (
        <>
          <div className="h-px w-px" aria-hidden="true" />
          <div className="mx-auto w-full max-w-5xl">
            <h2 className="homepage-section-title">Projects</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {profile.projects.map((project) => (
                <HomeCard key={project.name} project={project} />
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="mx-auto w-full max-w-3xl px-3 py-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 flex items-center justify-between"
            >
              <h1 className="text-4xl font-bold">Projects</h1>
              <Link to="/" className="font-medium text-orange-600 transition hover:text-orange-700">
                ← Back Home
              </Link>
            </motion.div>
          </div>

          <div className="mx-auto grid w-full max-w-3xl grid-cols-2 gap-6 px-3 py-12 lg:grid-cols-1 2xl:grid-cols-2">
            {profile.projects.map((project, index) => (
              <PageCard key={project.name} project={project} index={index} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function HomeCard({ project }: { project: ProjectItem }) {
  return (
    <a
      href={project.link}
      target="_blank"
      rel="noreferrer"
      className="homepage-glass-card transition hover:-translate-y-1"
    >
      <h3 className="text-xl font-bold text-slate-900">{project.name}</h3>
      <p className="mt-2 text-sm text-slate-800">{project.desc}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {project.tech.map((tech) => (
          <span key={tech} className="homepage-pill-dark">
            {tech}
          </span>
        ))}
      </div>
    </a>
  );
}

function PageCard({ project, index }: { project: ProjectItem; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15 }}
      viewport={{ once: true }}
    >
      <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }} className="h-full">
        <div className="flex h-full cursor-pointer flex-col items-start gap-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
          <h2 className="text-xl font-bold text-slate-900">{project.name}</h2>
          <p className="text-sm text-gray-600">{project.desc}</p>

          <div className="w-full border-t border-gray-200" />

          <div className="w-full">
            <div className="mb-2 font-medium text-orange-700">Tech Stack</div>
            <div className="flex flex-wrap items-start justify-center gap-2">
              {project.tech.map((tech) => (
                <span key={tech} className="inline-block rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-800">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={() => window.open(project.link, "_blank", "noopener,noreferrer")}
            className="mt-2 w-full rounded-lg bg-[#F97316] px-4 py-2 text-base font-medium text-[#0B1020] transition-all duration-200 hover:bg-[#FB923C] active:bg-[#EA580C]"
          >
            View on GitHub →
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
