import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export interface TimelineEntry {
  title: string;
  organization: string;
  years?: string;
  details?: string[];
}

interface TimelineSectionProps {
  heading: string;
  entries: TimelineEntry[];
  /** On the home page: light cards and no Home link. Otherwise the section is a page of its own. */
  embedded: boolean;
}

/** A titled list of dated entries. Shared by Education and Experience. */
export function TimelineSection({ heading, entries, embedded }: TimelineSectionProps) {
  return (
    <div className="relative min-h-screen">
      {embedded ? (
        <div className="mx-auto w-full max-w-5xl">
          <h2 className="homepage-section-title">{heading}</h2>
          <div className="mt-8 space-y-5">
            {entries.map((entry, index) => (
              <HomeCard key={`${entry.organization}-${index}`} entry={entry} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex items-center justify-between"
          >
            <h1 className="text-4xl font-semibold">{heading}</h1>
            <Link to="/" className="text-white/70 transition hover:text-white">
              ← Home
            </Link>
          </motion.div>

          <div className="mt-8 space-y-6">
            {entries.map((entry, index) => (
              <PageCard key={`${entry.organization}-${index}`} entry={entry} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function HomeCard({ entry }: { entry: TimelineEntry }) {
  return (
    <div className="homepage-glass-card">
      <h3 className="text-xl font-bold text-slate-900">{entry.title}</h3>
      <p className="mt-1 text-slate-700">{entry.organization}</p>
      <p className="mt-1 text-sm text-slate-700">{entry.years}</p>
      {entry.details?.length ? (
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          {entry.details.map((detail) => (
            <li key={detail}>• {detail}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function PageCard({ entry, index }: { entry: TimelineEntry; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:bg-white/10"
    >
      <h2 className="text-xl font-semibold text-white">{entry.title}</h2>
      <p className="mt-1 text-white/60">{entry.organization}</p>
      <p className="mt-2 text-sm text-white/50">{entry.years}</p>
      {entry.details?.length ? (
        <ul className="mt-4 space-y-2">
          {entry.details.map((detail) => (
            <li key={detail} className="flex items-start text-sm text-white/70">
              <span className="mr-3 text-orange-500">•</span>
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </motion.div>
  );
}
